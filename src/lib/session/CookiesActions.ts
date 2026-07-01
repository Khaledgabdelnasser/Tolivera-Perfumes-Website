// Server-only utilities. These are NOT Server Actions: marking the file
// "use server" would expose setCookies/deleteCookie as client-callable RPC
// endpoints, letting a client write a validly-encrypted USER_SESSION cookie
// (session forgery) or delete arbitrary cookies. Call these only from server
// code (Server Components, Route Handlers, or intent-specific Server Actions
// like login/logout). The "server-only" import fails the build if this module
// is ever pulled into a client bundle.
import "server-only";

import { cookies } from "next/headers";
import { decryptData, encryptData } from "@/lib/session/authSession";
import { SESSION_EXPIRED_TIME } from "@/constants";
import { CookieSetting } from "@/lib/types";

export async function getCookie(cookieName: string) {
  const session = (await cookies()).get(cookieName)?.value;
  if (!session) return null;
  try {
    return decryptData(session);
  } catch (error) {
    console.error("Session Decryption Error:", error);
    return null;
  }
}

export async function setCookies<T>(values: T | null, cookieName: string, cookieSetting?: CookieSetting | null) {
  const session = encryptData(values);
  (await cookies()).set(cookieName, session, cookieSetting || SESSION_EXPIRED_TIME);
}

export async function deleteCookie(cookieName: string) {
  (await cookies()).delete(cookieName);
}
