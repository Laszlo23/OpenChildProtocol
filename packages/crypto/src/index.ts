/**
 * Client-side encryption utilities for KinderStimme Evidence Vault.
 * Zero-knowledge: keys never leave the client.
 */

const ALGO = "AES-GCM";
const KEY_LENGTH = 256;
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const PBKDF2_ITERATIONS = 310_000;

export interface EncryptedBlob {
  ciphertext: ArrayBuffer;
  iv: Uint8Array;
  salt: Uint8Array;
}

export interface DocumentHash {
  /** keccak256-compatible hex hash of ciphertext bytes */
  hash: string;
  algorithm: "sha-256";
}

/** Derive AES key from passphrase using PBKDF2 (Web Crypto). */
export async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: ALGO, length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"],
  );
}

/** Encrypt file bytes with AES-256-GCM. */
export async function encryptFile(data: ArrayBuffer, passphrase: string): Promise<EncryptedBlob> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveKey(passphrase, salt);
  const ciphertext = await crypto.subtle.encrypt({ name: ALGO, iv }, key, data);
  return { ciphertext, iv, salt };
}

/** Decrypt file bytes. */
export async function decryptFile(blob: EncryptedBlob, passphrase: string): Promise<ArrayBuffer> {
  const key = await deriveKey(passphrase, blob.salt);
  return crypto.subtle.decrypt({ name: ALGO, iv: blob.iv }, key, blob.ciphertext);
}

/** SHA-256 hash of ciphertext for blockchain anchoring. */
export async function hashCiphertext(ciphertext: ArrayBuffer): Promise<DocumentHash> {
  const digest = await crypto.subtle.digest("SHA-256", ciphertext);
  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return { hash, algorithm: "sha-256" };
}

/** Pack encrypted blob for IPFS upload. */
export function packEncryptedBlob(blob: EncryptedBlob): Uint8Array {
  const ct = new Uint8Array(blob.ciphertext);
  const packed = new Uint8Array(blob.salt.length + blob.iv.length + ct.length);
  packed.set(blob.salt, 0);
  packed.set(blob.iv, blob.salt.length);
  packed.set(ct, blob.salt.length + blob.iv.length);
  return packed;
}

/** Unpack encrypted blob from IPFS download. */
export function unpackEncryptedBlob(data: Uint8Array): EncryptedBlob {
  const salt = data.slice(0, SALT_LENGTH);
  const iv = data.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const ciphertext = data.slice(SALT_LENGTH + IV_LENGTH).buffer;
  return { ciphertext, iv, salt };
}

/** Simple PII detection patterns for Austrian context (client-side pre-redaction). */
export type PiiMatchType =
  | "name"
  | "address"
  | "email"
  | "phone"
  | "svnr"
  | "birthdate"
  | "case_number"
  | "place";

export interface PiiMatch {
  type: PiiMatchType;
  start: number;
  end: number;
  text: string;
}

const PII_PATTERNS: { type: PiiMatchType; regex: RegExp }[] = [
  { type: "email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { type: "phone", regex: /(\+43|0)\s?[\d\s\-/]{6,14}/g },
  { type: "svnr", regex: /\b\d{4}\s?\d{6}\b/g },
  { type: "birthdate", regex: /\b\d{1,2}\.\d{1,2}\.\d{4}\b/g },
  { type: "case_number", regex: /\b\d+\s?[A-Za-z]+\s?\d{2,4}[a-z]?\b/g },
  {
    type: "address",
    regex: /\b(Straße|Str\.|Gasse|Platz|Weg)\s+[\w\s\-]+\d{1,4}[,\s]+\d{4,5}\s+\w+/gi,
  },
  { type: "place", regex: /\b(Wien|Graz|Linz|Salzburg|Innsbruck|Klagenfurt|St\.?\s?Pölten|Bregenz|Eisenstadt)\b/g },
];

export function detectPii(text: string): PiiMatch[] {
  const matches: PiiMatch[] = [];
  for (const { type, regex } of PII_PATTERNS) {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      matches.push({ type, start: m.index, end: m.index + m[0].length, text: m[0] });
    }
  }
  return matches.sort((a, b) => a.start - b.start);
}

/** Redact PII matches with black boxes in plain text. */
export function redactPii(text: string, matches: PiiMatch[]): string {
  let result = text;
  for (const m of [...matches].reverse()) {
    result = result.slice(0, m.start) + "█".repeat(m.text.length) + result.slice(m.end);
  }
  return result;
}

export function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function base64ToBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
