import { describe, expect, test } from "bun:test";
import {
  decryptFile,
  detectPii,
  encryptFile,
  hashCiphertext,
  packEncryptedBlob,
  redactPii,
  unpackEncryptedBlob,
} from "./index";

describe("crypto", () => {
  test("encrypt/decrypt roundtrip", async () => {
    const data = new TextEncoder().encode("Gerichtsbeschluss Test").buffer;
    const encrypted = await encryptFile(data, "test-passphrase");
    const decrypted = await decryptFile(encrypted, "test-passphrase");
    expect(new TextDecoder().decode(decrypted)).toBe("Gerichtsbeschluss Test");
  });

  test("pack/unpack roundtrip", async () => {
    const data = new TextEncoder().encode("test").buffer;
    const encrypted = await encryptFile(data, "pass");
    const packed = packEncryptedBlob(encrypted);
    const unpacked = unpackEncryptedBlob(packed);
    const decrypted = await decryptFile(unpacked, "pass");
    expect(new TextDecoder().decode(decrypted)).toBe("test");
  });

  test("hash ciphertext", async () => {
    const data = new Uint8Array([1, 2, 3]).buffer;
    const { hash } = await hashCiphertext(data);
    expect(hash).toHaveLength(64);
  });

  test("detect and redact PII", () => {
    const text = "Kontakt: max@example.com oder +43 1 2345678";
    const matches = detectPii(text);
    expect(matches.length).toBeGreaterThan(0);
    const redacted = redactPii(text, matches);
    expect(redacted).not.toContain("max@example.com");
  });
});
