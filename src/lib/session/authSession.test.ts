import { describe, it, expect } from "vitest";

import { encryptData, decryptData } from "@/lib/session/authSession";

describe("authSession (AES-256-GCM)", () => {
  it("round-trips an object through encrypt/decrypt", () => {
    const payload = { access_token: "abc", refresh_token: "def", n: 42 };
    const decrypted = decryptData(encryptData(payload));
    expect(decrypted).toEqual(payload);
  });

  it("produces a different ciphertext each time (random IV)", () => {
    const payload = { a: 1 };
    expect(encryptData(payload)).not.toBe(encryptData(payload));
  });

  it("rejects tampered ciphertext (auth tag mismatch)", () => {
    const encrypted = encryptData({ secret: "value" });
    // Flip one character in the middle of the base64 payload.
    const i = Math.floor(encrypted.length / 2);
    const swap = encrypted[i] === "A" ? "B" : "A";
    const tampered = encrypted.slice(0, i) + swap + encrypted.slice(i + 1);

    expect(() => decryptData(tampered)).toThrow();
  });
});
