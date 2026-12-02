import * as Crypto from 'expo-crypto';
import { gcm } from '@noble/ciphers/aes.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';

export const ENCRYPTED_BACKUP_FORMAT = 'void-encrypted-backup';
export const ENCRYPTED_BACKUP_VERSION = 2;
export const ENCRYPTED_BACKUP_VERSION_BINARY = 3;

const DEFAULT_KDF_ITERATIONS = 100000;
const NATIVE_KDF_ITERATIONS = 600000;
const MIN_KDF_ITERATIONS = 10000;
const MAX_KDF_ITERATIONS = 2000000;

const KDF_YIELD_EVERY = 2000;
const CHUNK_SIZE = 512 * 1024;
const MIN_CHUNK_SIZE = 4096;
const MAX_CHUNK_SIZE = 16 * 1024 * 1024;
const TAG_LEN = 16;
const HEADER_LEN = 44;
const MAGIC = [0x56, 0x4f, 0x49, 0x44, 0x42, 0x4b, 0x03, 0x00];

export type CryptoProgress = (phase: 'key' | 'data', fraction: number) => void;

export type BackupCryptoErrorKind = 'auth' | 'corrupt';
export class BackupCryptoError extends Error {
  kind: BackupCryptoErrorKind;
  constructor(kind: BackupCryptoErrorKind, message: string) {
    super(message);
    this.kind = kind;
    this.name = 'BackupCryptoError';
  }
}

export interface EncryptedBackupEnvelope {
  format: typeof ENCRYPTED_BACKUP_FORMAT;
  version: number;
  kdf: 'pbkdf2-sha256';
  iterations: number;
  cipher: 'aes-256-gcm';
  salt: string;
  nonce: string;
  ciphertext: string;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_CODES = new Uint8Array(64);
for (let i = 0; i < 64; i++) B64_CODES[i] = B64.charCodeAt(i);
const B64_LOOKUP = new Int16Array(256).fill(-1);
for (let i = 0; i < 64; i++) B64_LOOKUP[B64.charCodeAt(i)] = i;
B64_LOOKUP['-'.charCodeAt(0)] = 62;
B64_LOOKUP['_'.charCodeAt(0)] = 63;

export function bytesToBase64(bytes: Uint8Array): string {
  const len = bytes.length;
  const outLen = Math.ceil(len / 3) * 4;
  const codes = new Uint8Array(outLen);
  let o = 0;
  let i = 0;
  for (; i + 2 < len; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    codes[o++] = B64_CODES[n >> 18];
    codes[o++] = B64_CODES[(n >> 12) & 63];
    codes[o++] = B64_CODES[(n >> 6) & 63];
    codes[o++] = B64_CODES[n & 63];
  }
  const rem = len - i;
  if (rem === 1) {
    const n = bytes[i] << 16;
    codes[o++] = B64_CODES[n >> 18];
    codes[o++] = B64_CODES[(n >> 12) & 63];
    codes[o++] = 61;
    codes[o++] = 61;
  } else if (rem === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    codes[o++] = B64_CODES[n >> 18];
    codes[o++] = B64_CODES[(n >> 12) & 63];
    codes[o++] = B64_CODES[(n >> 6) & 63];
    codes[o++] = 61;
  }
  const parts: string[] = [];
  const STEP = 16384;
  for (let p = 0; p < outLen; p += STEP) {
    parts.push(String.fromCharCode.apply(null, Array.prototype.slice.call(codes, p, p + STEP) as number[]));
  }
  return parts.join('');
}

export function base64ToBytes(input: string): Uint8Array {
  const n = input.length;
  const buf = new Uint8Array(Math.ceil((n * 3) / 4) + 3);
  let o = 0;
  let acc = 0;
  let bits = 0;
  let valid = 0;
  for (let i = 0; i < n; i++) {
    const c = input.charCodeAt(i);
    if (c === 61) break;
    if (c === 10 || c === 13 || c === 32 || c === 9) continue;
    const v = c < 256 ? B64_LOOKUP[c] : -1;
    if (v < 0) throw new Error('Invalid base64 character');
    valid++;
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      buf[o++] = (acc >> bits) & 0xff;
      acc &= (1 << bits) - 1;
    }
  }
  if (valid === 0 || valid % 4 === 1) throw new Error('Invalid base64 length');
  return buf.slice(0, o);
}

export function encodeUtf8Bytes(text: string): Uint8Array {
  return utf8ToBytes(text);
}

export function decodeUtf8Bytes(bytes: Uint8Array): string {
  let raw = '';
  if (typeof TextDecoder !== 'undefined') {
    try {
      raw = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
    } catch { }
  }
  const chunks: string[] = [];
  let part = '';
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    if (b0 < 0x80) {
      part += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) {
      const b1 = bytes[i++] & 0x3f;
      part += String.fromCharCode(((b0 & 0x1f) << 6) | b1);
    } else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
      const b1 = bytes[i++] & 0x3f;
      const b2 = bytes[i++] & 0x3f;
      part += String.fromCharCode(((b0 & 0x0f) << 12) | (b1 << 6) | b2);
    } else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
      const b1 = bytes[i++] & 0x3f;
      const b2 = bytes[i++] & 0x3f;
      const b3 = bytes[i++] & 0x3f;
      const cp = (((b0 & 0x07) << 18) | (b1 << 12) | (b2 << 6) | b3) - 0x10000;
      part += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
    } else {
      part += '\uFFFD';
    }
    if (part.length >= 4096) {
      chunks.push(part);
      part = '';
    }
  }
  if (part) chunks.push(part);
  raw = chunks.join('');
  return raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
}

export function normalizePassphrase(p: string): string {
  let s = p || '';
  try {
    s = s.normalize('NFKC');
  } catch { }
  return s.trim();
}

export function passphraseCandidates(p: string): string[] {
  const raw = p || '';
  const list = [normalizePassphrase(raw), raw.trim(), raw];
  return list.filter((v, i) => v.length > 0 && list.indexOf(v) === i);
}

const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

const SHA256_IV = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
]);

function sha256Compress(s: Uint32Array, w: Uint32Array, out: Uint32Array): void {
  for (let i = 16; i < 64; i++) {
    const w15 = w[i - 15];
    const w2 = w[i - 2];
    const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
    const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
  }
  let a = s[0] | 0, b = s[1] | 0, c = s[2] | 0, d = s[3] | 0;
  let e = s[4] | 0, f = s[5] | 0, g = s[6] | 0, h = s[7] | 0;
  for (let i = 0; i < 64; i++) {
    const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const ch = (e & f) ^ (~e & g);
    const t1 = (h + S1 + ch + K256[i] + w[i]) | 0;
    const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const maj = (a & b) ^ (a & c) ^ (b & c);
    const t2 = (S0 + maj) | 0;
    h = g; g = f; f = e; e = (d + t1) | 0;
    d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  out[0] = (s[0] + a) | 0; out[1] = (s[1] + b) | 0; out[2] = (s[2] + c) | 0; out[3] = (s[3] + d) | 0;
  out[4] = (s[4] + e) | 0; out[5] = (s[5] + f) | 0; out[6] = (s[6] + g) | 0; out[7] = (s[7] + h) | 0;
}

function bytesToWords(bytes: Uint8Array, out: Uint32Array, count: number): void {
  for (let i = 0; i < count; i++) {
    const j = i * 4;
    out[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
  }
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function pbkdf2Sha256Fast(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  onProgress?: (fraction: number) => void
): Promise<Uint8Array> {
  const keyBlock = new Uint8Array(64);
  if (password.length > 64) keyBlock.set(sha256(password));
  else keyBlock.set(password);

  const ipad = new Uint8Array(64);
  const opad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    ipad[i] = keyBlock[i] ^ 0x36;
    opad[i] = keyBlock[i] ^ 0x5c;
  }

  const w = new Uint32Array(64);
  const innerState = new Uint32Array(8);
  const outerState = new Uint32Array(8);
  bytesToWords(ipad, w, 16);
  sha256Compress(SHA256_IV, w, innerState);
  bytesToWords(opad, w, 16);
  sha256Compress(SHA256_IV, w, outerState);

  const msg = new Uint8Array(salt.length + 4);
  msg.set(salt);
  msg[salt.length + 3] = 1;
  const u1 = hmac(sha256, password, msg);

  const u = new Uint32Array(8);
  const t = new Uint32Array(8);
  const tmp = new Uint32Array(8);
  bytesToWords(u1, u, 8);
  t.set(u);

  w[8] = 0x80000000;
  for (let i = 9; i < 15; i++) w[i] = 0;
  w[15] = 768;

  let done = 1;
  while (done < iterations) {
    const end = Math.min(iterations, done + KDF_YIELD_EVERY);
    for (let n = done; n < end; n++) {
      w[0] = u[0]; w[1] = u[1]; w[2] = u[2]; w[3] = u[3];
      w[4] = u[4]; w[5] = u[5]; w[6] = u[6]; w[7] = u[7];
      sha256Compress(innerState, w, tmp);
      w[0] = tmp[0]; w[1] = tmp[1]; w[2] = tmp[2]; w[3] = tmp[3];
      w[4] = tmp[4]; w[5] = tmp[5]; w[6] = tmp[6]; w[7] = tmp[7];
      sha256Compress(outerState, w, u);
      t[0] ^= u[0]; t[1] ^= u[1]; t[2] ^= u[2]; t[3] ^= u[3];
      t[4] ^= u[4]; t[5] ^= u[5]; t[6] ^= u[6]; t[7] ^= u[7];
    }
    done = end;
    if (onProgress) onProgress(done / iterations);
    if (done < iterations) await yieldToUi();
  }

  const out = new Uint8Array(32);
  for (let i = 0; i < 8; i++) {
    out[i * 4] = t[i] >>> 24;
    out[i * 4 + 1] = (t[i] >>> 16) & 0xff;
    out[i * 4 + 2] = (t[i] >>> 8) & 0xff;
    out[i * 4 + 3] = t[i] & 0xff;
  }
  return out;
}

async function tryNativePbkdf2(
  passwordBytes: Uint8Array,
  salt: Uint8Array,
  iterations: number
): Promise<Uint8Array | null> {
  try {
    const subtle = (globalThis as { crypto?: { subtle?: SubtleCrypto } }).crypto?.subtle;
    if (!subtle || typeof subtle.importKey !== 'function' || typeof subtle.deriveBits !== 'function') {
      return null;
    }
    const baseKey = await subtle.importKey('raw', passwordBytes as unknown as BufferSource, { name: 'PBKDF2' }, false, ['deriveBits']);
    const derived = await subtle.deriveBits(
      { name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations, hash: 'SHA-256' },
      baseKey,
      256
    );
    return new Uint8Array(derived);
  } catch {
    return null;
  }
}

async function deriveKeyForDecrypt(
  passphrase: string,
  salt: Uint8Array,
  iterations: number,
  onProgress?: CryptoProgress
): Promise<Uint8Array> {
  const pw = utf8ToBytes(passphrase);
  try {
    const native = await tryNativePbkdf2(pw, salt, iterations);
    if (native) return native;
    return await pbkdf2Sha256Fast(pw, salt, iterations, (f) => onProgress?.('key', f));
  } finally {
    pw.fill(0);
  }
}

function writeU32(buf: Uint8Array, off: number, v: number): void {
  buf[off] = (v >>> 24) & 0xff;
  buf[off + 1] = (v >>> 16) & 0xff;
  buf[off + 2] = (v >>> 8) & 0xff;
  buf[off + 3] = v & 0xff;
}

function readU32(buf: Uint8Array, off: number): number {
  return ((buf[off] << 24) | (buf[off + 1] << 16) | (buf[off + 2] << 8) | buf[off + 3]) >>> 0;
}

function buildChunkNonce(prefix: Uint8Array, index: number): Uint8Array {
  const n = new Uint8Array(12);
  n.set(prefix, 0);
  writeU32(n, 8, index);
  return n;
}

function buildChunkAad(header: Uint8Array, index: number): Uint8Array {
  const aad = new Uint8Array(HEADER_LEN + 4);
  aad.set(header, 0);
  writeU32(aad, HEADER_LEN, index);
  return aad;
}

export function isEncryptedBackupBinary(bytes: Uint8Array): boolean {
  if (bytes.length < HEADER_LEN + TAG_LEN) return false;
  for (let i = 0; i < MAGIC.length; i++) {
    if (bytes[i] !== MAGIC[i]) return false;
  }
  return true;
}

export async function encryptBackupBytes(
  plain: Uint8Array,
  passphrase: string,
  onProgress?: CryptoProgress
): Promise<Uint8Array> {
  const pass = normalizePassphrase(passphrase);
  if (!pass) throw new Error('Passphrase is required');
  if (plain.length > 0x7fffffff) throw new Error('Backup too large');

  const salt = await Crypto.getRandomBytesAsync(16);
  const noncePrefix = await Crypto.getRandomBytesAsync(8);

  const pw = utf8ToBytes(pass);
  let key: Uint8Array | null = null;
  let iterations = DEFAULT_KDF_ITERATIONS;
  try {
    const native = await tryNativePbkdf2(pw, salt, NATIVE_KDF_ITERATIONS);
    if (native) {
      key = native;
      iterations = NATIVE_KDF_ITERATIONS;
    } else {
      key = await pbkdf2Sha256Fast(pw, salt, DEFAULT_KDF_ITERATIONS, (f) => onProgress?.('key', f));
    }
  } finally {
    pw.fill(0);
  }

  const total = plain.length;
  const chunkCount = Math.max(1, Math.ceil(total / CHUNK_SIZE));
  const out = new Uint8Array(HEADER_LEN + total + chunkCount * TAG_LEN);
  out.set(MAGIC, 0);
  writeU32(out, 8, iterations);
  out.set(salt, 12);
  out.set(noncePrefix, 28);
  writeU32(out, 36, CHUNK_SIZE);
  writeU32(out, 40, total);
  const header = out.slice(0, HEADER_LEN);

  let outOff = HEADER_LEN;
  for (let i = 0; i < chunkCount; i++) {
    const start = i * CHUNK_SIZE;
    const slice = plain.subarray(start, Math.min(total, start + CHUNK_SIZE));
    const sealed = gcm(key, buildChunkNonce(noncePrefix, i), buildChunkAad(header, i)).encrypt(slice);
    out.set(sealed, outOff);
    outOff += sealed.length;
    onProgress?.('data', (i + 1) / chunkCount);
    if (i + 1 < chunkCount) await yieldToUi();
  }
  key.fill(0);
  return out;
}

export async function decryptBackupBinary(
  file: Uint8Array,
  passphrase: string,
  onProgress?: CryptoProgress
): Promise<Uint8Array> {
  if (!isEncryptedBackupBinary(file)) throw new BackupCryptoError('corrupt', 'Not an encrypted VOID backup');
  const iterations = readU32(file, 8);
  const chunkSize = readU32(file, 36);
  const total = readU32(file, 40);
  if (
    iterations < MIN_KDF_ITERATIONS ||
    iterations > MAX_KDF_ITERATIONS ||
    chunkSize < MIN_CHUNK_SIZE ||
    chunkSize > MAX_CHUNK_SIZE
  ) {
    throw new BackupCryptoError('corrupt', 'Invalid backup header');
  }
  const chunkCount = Math.max(1, Math.ceil(total / chunkSize));
  if (file.length !== HEADER_LEN + total + chunkCount * TAG_LEN) {
    throw new BackupCryptoError('corrupt', 'Backup file is incomplete');
  }

  const header = file.slice(0, HEADER_LEN);
  const salt = file.slice(12, 28);
  const noncePrefix = file.slice(28, 36);
  const key = await deriveKeyForDecrypt(passphrase, salt, iterations, onProgress);

  const out = new Uint8Array(total);
  let inOff = HEADER_LEN;
  let outOff = 0;
  try {
    for (let i = 0; i < chunkCount; i++) {
      const plainLen = Math.min(chunkSize, total - i * chunkSize);
      const sealed = file.subarray(inOff, inOff + plainLen + TAG_LEN);
      let opened: Uint8Array;
      try {
        opened = gcm(key, buildChunkNonce(noncePrefix, i), buildChunkAad(header, i)).decrypt(sealed);
      } catch {
        throw new BackupCryptoError('auth', 'Incorrect passphrase or corrupted backup');
      }
      out.set(opened, outOff);
      inOff += plainLen + TAG_LEN;
      outOff += plainLen;
      onProgress?.('data', (i + 1) / chunkCount);
      if (i + 1 < chunkCount) await yieldToUi();
    }
  } finally {
    key.fill(0);
  }
  return out;
}

function buildLegacyAad(version: number, iterations: number): Uint8Array {
  return utf8ToBytes(`${ENCRYPTED_BACKUP_FORMAT}:${version}:${iterations}`);
}

export function parseEncryptedBackupEnvelope(rawText: string): EncryptedBackupEnvelope | null {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (
      parsed.format !== ENCRYPTED_BACKUP_FORMAT ||
      parsed.version !== ENCRYPTED_BACKUP_VERSION ||
      parsed.kdf !== 'pbkdf2-sha256' ||
      parsed.cipher !== 'aes-256-gcm' ||
      typeof parsed.iterations !== 'number' ||
      parsed.iterations < MIN_KDF_ITERATIONS ||
      parsed.iterations > MAX_KDF_ITERATIONS ||
      typeof parsed.salt !== 'string' ||
      typeof parsed.nonce !== 'string' ||
      typeof parsed.ciphertext !== 'string'
    ) {
      return null;
    }
    return parsed as EncryptedBackupEnvelope;
  } catch {
    return null;
  }
}

export async function decryptBackupBytes(
  envelope: EncryptedBackupEnvelope,
  passphrase: string,
  onProgress?: CryptoProgress
): Promise<Uint8Array> {
  if (!passphrase) throw new Error('Passphrase is required');
  let salt: Uint8Array, nonce: Uint8Array, ciphertext: Uint8Array;
  try {
    salt = base64ToBytes(envelope.salt);
    nonce = base64ToBytes(envelope.nonce);
    ciphertext = base64ToBytes(envelope.ciphertext);
  } catch {
    throw new BackupCryptoError('corrupt', 'Corrupted backup envelope');
  }
  if (salt.length < 8 || nonce.length !== 12 || ciphertext.length < 16) {
    throw new BackupCryptoError('corrupt', 'Corrupted backup envelope');
  }
  const key = await deriveKeyForDecrypt(passphrase, salt, envelope.iterations, onProgress);
  try {
    onProgress?.('data', 0.5);
    await yieldToUi();
    return gcm(key, nonce, buildLegacyAad(envelope.version, envelope.iterations)).decrypt(ciphertext);
  } catch {
    throw new BackupCryptoError('auth', 'Incorrect passphrase or corrupted backup');
  } finally {
    key.fill(0);
  }
}
