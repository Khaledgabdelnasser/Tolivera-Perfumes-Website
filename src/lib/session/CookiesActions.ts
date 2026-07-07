// Server-only session cookie helpers. NOT a "use server" module — these are
// utilities called *from* Server Actions (auth-actions) and Server Components,
// never exposed to the client as RPC. The session (incl. the refresh token) is
// AES-256-GCM encrypted at rest so a stolen cookie is useless without the key.
import "server-only";

import { cookies } from "next/headers";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { CookiesNames, type CookieSetting, type UserSession } from "@/lib/types";

const ALGORITHM = "aes-256-gcm";
const DEFAULT_MAX_AGE = 60 * 60 * 24 * 7; // 7 days — matches the refresh-token lifetime.

/**
 * 32-byte key derived from NEXT_NODE_FORGE_SECRET_KEY (64 hex chars). Resolved
 * lazily so a missing key fails loudly at first use, not at import time.
 */
function getKey(): Buffer {
  const secret = process.env.NEXT_NODE_FORGE_SECRET_KEY;
  if (!secret) {
    throw new Error(
      "NEXT_NODE_FORGE_SECRET_KEY is not set — cannot encrypt the session cookie.",
    );
  }
  const key = Buffer.from(secret, "hex");
  if (key.length !== 32) {
    throw new Error(
      "NEXT_NODE_FORGE_SECRET_KEY must be 32 bytes (64 hex characters).",
    );
  }
  return key;
}

/** Encrypt a UTF-8 string to `iv.tag.ciphertext` (all base64url). */
function encrypt(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

/** Reverse of `encrypt`. Returns `null` for any tampered/malformed value. */
function decrypt(token: string): string | null {
  const [ivPart, tagPart, dataPart] = token.split(".");
  if (!ivPart || !tagPart || !dataPart) return null;
  try {
    const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivPart, "base64url"));
    decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataPart, "base64url")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

/**
 * Persist a value into an encrypted, http-only cookie. Must be called from a
 * Server Action or Route Handler (Next.js only allows writing cookies there).
 */
export async function setCookies<T>(
  value: T,
  name: CookiesNames,
  options: CookieSetting = {},
): Promise<void> {
  const store = await cookies();
  store.set(name, encrypt(JSON.stringify(value)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DEFAULT_MAX_AGE,
    ...options,
  });
}

/** Read + decrypt a cookie. Defaults to the session shape (the only cookie today). */
export async function getCookie<T = UserSession>(name: CookiesNames): Promise<T | null> {
  const store = await cookies();
  const raw = store.get(name)?.value;
  if (!raw) return null;
  const decrypted = decrypt(raw);
  if (!decrypted) return null;
  try {
    return JSON.parse(decrypted) as T;
  } catch {
    return null;
  }
}

/** Remove a cookie (used on logout / invalid session). */
export async function deleteCookie(name: CookiesNames): Promise<void> {
  const store = await cookies();
  store.delete(name);
}
