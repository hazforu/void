import * as Crypto from 'expo-crypto';
import { gcm } from '@noble/ciphers/aes.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { clean, createView, utf8ToBytes } from '@noble/hashes/utils.js';

export const ENCRYPTED_BACKUP_FORMAT = 'void-encrypted-backup';
export const ENCRYPTED_BACKUP_VERSION = 2;
const DEFAULT_KDF_ITERATIONS = 100000;
const NATIVE_KDF_ITERATIONS = 600000;
const MIN_KDF_ITERATIONS = 10000;
const MAX_KDF_ITERATIONS = 2000000;
const KDF_BATCH_ROUNDS = 2500;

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

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const hasB1 = i + 1 < len;
    const hasB2 = i + 2 < len;
    const b1 = hasB1 ? bytes[i + 1] : 0;
    const b2 = hasB2 ? bytes[i + 2] : 0;

    out += BASE64_CHARS[b0 >> 2];
    out += BASE64_CHARS[((b0 & 0x03) << 4) | (b1 >> 4)];
    out += hasB1 ? BASE64_CHARS[((b1 & 0x0f) << 2) | (b2 >> 6)] : '=';
    out += hasB2 ? BASE64_CHARS[b2 & 0x3f] : '=';
  }
  return out;
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[\r\n\s]/g, '');
  if (!clean || clean.length % 4 !== 0) {
    throw new Error('Invalid base64 length');
  }
  let padding = 0;
  if (clean.endsWith('==')) padding = 2;
  else if (clean.endsWith('=')) padding = 1;

  const outLen = (clean.length / 4) * 3 - padding;
  const out = new Uint8Array(outLen);
  let outIdx = 0;

  for (let i = 0; i < clean.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(clean[i]);
    const c1 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c2 = clean[i + 2] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 2]);
    const c3 = clean[i + 3] === '=' ? 0 : BASE64_CHARS.indexOf(clean[i + 3]);
    if (c0 < 0 || c1 < 0 || c2 < 0 || c3 < 0) {
      throw new Error('Invalid base64 character');
    }
    const triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
    if (outIdx < outLen) out[outIdx++] = (triple >> 16) & 0xff;
    if (outIdx < outLen) out[outIdx++] = (triple >> 8) & 0xff;
    if (outIdx < outLen) out[outIdx++] = triple & 0xff;
  }
  return out;
}

export function decodeUtf8Bytes(bytes: Uint8Array): string {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8').decode(bytes);
  }
  let res = '';
  for (let i = 0; i < bytes.length; i++) {
    res += String.fromCharCode(bytes[i]);
  }
  return decodeURIComponent(escape(res));
}

function buildAad(version: number, iterations: number): Uint8Array {
  const label = `${ENCRYPTED_BACKUP_FORMAT}:${version}:${iterations}`;
  const out = new Uint8Array(label.length);
  for (let i = 0; i < label.length; i++) {
    out[i] = label.charCodeAt(i);
  }
  return out;
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function tryNativePbkdf2(
  passwordBytes: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  dkLen: number
): Promise<Uint8Array | null> {
  try {
    const subtle = (globalThis as { crypto?: { subtle?: SubtleCrypto } }).crypto?.subtle;
    if (!subtle || typeof subtle.importKey !== 'function' || typeof subtle.deriveBits !== 'function') {
      return null;
    }
    const baseKey = await subtle.importKey(
      'raw',
      passwordBytes as unknown as BufferSource,
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derived = await subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt as unknown as BufferSource,
        iterations,
        hash: 'SHA-256'
      },
      baseKey,
      dkLen * 8
    );
    return new Uint8Array(derived);
  } catch {
    return null;
  }
}

async function derivePbkdf2Batched(
  passwordBytes: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  dkLen = 32
): Promise<Uint8Array> {
  const dk = new Uint8Array(dkLen);
  const { iHash, oHash, outputLen } = hmac.create(sha256, passwordBytes);
  const u = new Uint8Array(outputLen);
  const counter = new Uint8Array(4);
  const view = createView(counter);
  const salted = iHash._cloneInto().update(salt);
  const work = oHash._cloneInto();

  try {
    for (let ti = 1, pos = 0; pos < dkLen; ti++, pos += outputLen) {
      const Ti = dk.subarray(pos, pos + outputLen);
      view.setInt32(0, ti, false);
      salted._cloneInto(work).update(counter).digestInto(u);
      oHash._cloneInto(work).update(u).digestInto(u);
      Ti.set(u.subarray(0, Ti.length));

      let done = 1;
      while (done < iterations) {
        const end = Math.min(iterations, done + KDF_BATCH_ROUNDS);
        for (let ui = done; ui < end; ui++) {
          iHash._cloneInto(work).update(u).digestInto(u);
          oHash._cloneInto(work).update(u).digestInto(u);
          for (let j = 0; j < Ti.length; j++) {
            Ti[j] ^= u[j];
          }
        }
        done = end;
        if (done < iterations) {
          await yieldToUi();
        }
      }
    }
    return dk;
  } finally {
    iHash.destroy();
    oHash.destroy();
    salted.destroy();
    work.destroy();
    clean(u);
  }
}

export async function encryptBackupBytes(
  plainBytes: Uint8Array,
  passphrase: string
): Promise<string> {
  if (!passphrase) {
    throw new Error('Passphrase is required');
  }
  const salt = await Crypto.getRandomBytesAsync(16);
  const nonce = await Crypto.getRandomBytesAsync(12);
  const pwBytes = utf8ToBytes(passphrase);
  let key: Uint8Array | null = null;
  let iterations = DEFAULT_KDF_ITERATIONS;

  try {
    const nativeKey = await tryNativePbkdf2(pwBytes, salt, NATIVE_KDF_ITERATIONS, 32);
    if (nativeKey) {
      key = nativeKey;
      iterations = NATIVE_KDF_ITERATIONS;
    } else {
      key = await derivePbkdf2Batched(pwBytes, salt, DEFAULT_KDF_ITERATIONS, 32);
    }
  } finally {
    clean(pwBytes);
  }

  const aad = buildAad(ENCRYPTED_BACKUP_VERSION, iterations);
  const encrypted = gcm(key, nonce, aad).encrypt(plainBytes);

  const envelope: EncryptedBackupEnvelope = {
    format: ENCRYPTED_BACKUP_FORMAT,
    version: ENCRYPTED_BACKUP_VERSION,
    kdf: 'pbkdf2-sha256',
    iterations,
    cipher: 'aes-256-gcm',
    salt: bytesToBase64(salt),
    nonce: bytesToBase64(nonce),
    ciphertext: bytesToBase64(encrypted)
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseEncryptedBackupEnvelope(rawText: string): EncryptedBackupEnvelope | null {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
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
  passphrase: string
): Promise<Uint8Array> {
  if (!passphrase) {
    throw new Error('Passphrase is required');
  }
  const salt = base64ToBytes(envelope.salt);
  const nonce = base64ToBytes(envelope.nonce);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  if (salt.length < 8 || nonce.length !== 12 || ciphertext.length < 16) {
    throw new Error('Corrupted backup envelope');
  }
  const pwBytes = utf8ToBytes(passphrase);
  let key: Uint8Array;
  try {
    const nativeKey = await tryNativePbkdf2(pwBytes, salt, envelope.iterations, 32);
    key = nativeKey || (await derivePbkdf2Batched(pwBytes, salt, envelope.iterations, 32));
  } finally {
    clean(pwBytes);
  }
  const aad = buildAad(envelope.version, envelope.iterations);
  return gcm(key, nonce, aad).decrypt(ciphertext);
}
