import forge from "node-forge";
import { secretKey } from "@/constants";

/*
 * SECURITY: Session payloads are encrypted with AES-256-GCM, which is an
 * *authenticated* cipher. The previous implementation used AES-CBC with no
 * MAC, leaving cookies malleable and exposed to padding-oracle style attacks.
 * GCM stores an authentication tag that is verified on decryption, so any
 * tampering is rejected.
 *
 * The key is derived lazily (inside the functions) rather than at module load.
 * This matters because (a) it lets us throw a clear error when the secret is
 * missing instead of silently deriving a key from `undefined`, and (b) it
 * avoids evaluating the key during `next build` page-data collection — which
 * previously crashed the build when NEXT_NODE_FORGE_SECRET_KEY was unset.
 */
function getKey(): string {
  if (!secretKey) {
    throw new Error(
      "NEXT_NODE_FORGE_SECRET_KEY is required for session encryption but is not set."
    );
  }
  // 32-byte key for AES-256 derived from the configured secret.
  return forge.md.sha256.create().update(secretKey).digest().bytes();
}

const IV_LENGTH = 12; // 96-bit nonce, recommended for GCM
const TAG_LENGTH = 16; // 128-bit authentication tag

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const encryptData = (payload: any): string => {
  const key = getKey();
  const iv = forge.random.getBytesSync(IV_LENGTH);

  const cipher = forge.cipher.createCipher("AES-GCM", key);
  cipher.start({ iv });
  cipher.update(forge.util.createBuffer(JSON.stringify(payload), "utf8"));
  cipher.finish();

  const tag = cipher.mode.tag.getBytes();

  // Layout: IV (12) + TAG (16) + ciphertext, base64-encoded.
  const encryptedBytes = iv + tag + cipher.output.getBytes();
  return forge.util.encode64(encryptedBytes);
};

// Decrypt and authenticate the encrypted data.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const decryptData = (encryptedData: string): any => {
  const key = getKey();
  const bytes = forge.util.decode64(encryptedData);

  const iv = bytes.slice(0, IV_LENGTH);
  const tag = bytes.slice(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = bytes.slice(IV_LENGTH + TAG_LENGTH);

  const decipher = forge.cipher.createDecipher("AES-GCM", key);
  decipher.start({ iv, tag: forge.util.createBuffer(tag) });
  decipher.update(forge.util.createBuffer(ciphertext, "raw"));

  // finish() returns false if the authentication tag does not match,
  // i.e. the ciphertext was tampered with or the key is wrong.
  const success = decipher.finish();
  if (!success) {
    // Fails for tampered cookies and for legacy AES-CBC cookies written before
    // this change (users are transparently logged out once after deploy).
    throw new Error("Decryption failed");
  }

  return JSON.parse(decipher.output.toString());
};
