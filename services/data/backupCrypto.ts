import * as Crypto from 'expo-crypto';
import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

export const ENCRYPTED_BACKUP_FORMAT = 'void-encrypted-backup';
export const ENCRYPTED_BACKUP_VERSION = 2;
const DEFAULT_KDF_ITERATIONS = 600000;
const MIN_KDF_ITERATIONS = 10000;
const MAX_KDF_ITERATIONS = 2000000;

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

export async function encryptBackupBytes(
  plainBytes: Uint8Array,
  passphrase: string
): Promise<string> {
  if (!passphrase) {
    throw new Error('Passphrase is required');
  }
  const salt = await Crypto.getRandomBytesAsync(16);
  const nonce = await Crypto.getRandomBytesAsync(12);
  const key = await pbkdf2Async(sha256, passphrase, salt, {
    c: DEFAULT_KDF_ITERATIONS,
    dkLen: 32,
    asyncTick: 10
  });
  const aad = buildAad(ENCRYPTED_BACKUP_VERSION, DEFAULT_KDF_ITERATIONS);
  const encrypted = gcm(key, nonce, aad).encrypt(plainBytes);

  const envelope: EncryptedBackupEnvelope = {
    format: ENCRYPTED_BACKUP_FORMAT,
    version: ENCRYPTED_BACKUP_VERSION,
    kdf: 'pbkdf2-sha256',
    iterations: DEFAULT_KDF_ITERATIONS,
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
  const key = await pbkdf2Async(sha256, passphrase, salt, {
    c: envelope.iterations,
    dkLen: 32,
    asyncTick: 10
  });
  const aad = buildAad(envelope.version, envelope.iterations);
  return gcm(key, nonce, aad).decrypt(ciphertext);
}
