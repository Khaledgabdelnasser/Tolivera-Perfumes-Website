"use server";

/**
 * Intent-specific auth Server Actions. Unlike the generic `serverSideFetch`
 * (a server-only utility), these ARE meant to be called from the client — they
 * wrap the auth API and persist the session into the encrypted, http-only
 * cookie. The refresh token never leaves the server; only the short-lived
 * access token + the public user are returned to the client.
 */

import { serverSideFetch } from "@/lib/actions/server-actions";
import { getCookie, setCookies, deleteCookie } from "@/lib/session/CookiesActions";
import { CookiesNames } from "@/lib/types";
import type { PublicUser, UserSession } from "@/lib/types";

export interface AuthSuccess {
  ok: true;
  user: PublicUser;
  accessToken: string;
}

export interface AuthFailure {
  ok: false;
  status: number;
  message: string;
  fieldErrors?: { field: string; message: string }[];
}

export type AuthResult = AuthSuccess | AuthFailure;

type FetchResult = {
  data: UserSession | null;
  status?: number;
  error?: {
    error?: { message?: string; errors?: { field: string; message: string }[] };
  } | null;
};

/** Persist a successful auth response into the session cookie, or surface the error. */
async function persistSession(res: FetchResult): Promise<AuthResult> {
  const status = res.status ?? 500;
  if (res.data && status < 400) {
    await setCookies<UserSession>(res.data, CookiesNames.USER_SESSION);
    return { ok: true, user: res.data.user, accessToken: res.data.access_token };
  }
  return {
    ok: false,
    status,
    message: res.error?.error?.message ?? "Something went wrong. Please try again.",
    fieldErrors: res.error?.error?.errors,
  };
}

export async function loginAction(email: string, password: string): Promise<AuthResult> {
  const res = await serverSideFetch<UserSession>({
    end_Point: "/auth/login",
    method: "POST",
    data: { email, password },
  });
  return persistSession(res);
}

export async function registerAction(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const res = await serverSideFetch<UserSession>({
    end_Point: "/auth/register",
    method: "POST",
    data: input,
  });
  return persistSession(res);
}

/**
 * Refresh the access token using the server-side refresh token. Returns the new
 * access token, or `null` if the session is gone/invalid (in which case the
 * cookie is cleared). Shape matches tokenManager's `RefreshFn`.
 */
export async function refreshAction(): Promise<string | null> {
  const session = (await getCookie(CookiesNames.USER_SESSION)) as UserSession | null;
  if (!session?.refresh_token) return null;

  const res = await serverSideFetch<UserSession>({
    end_Point: "/auth/refresh",
    method: "POST",
    data: { refresh_token: session.refresh_token },
  });

  if (res.data && (res.status ?? 500) < 400) {
    // Refresh rotates the refresh token — store the whole new pair.
    await setCookies<UserSession>(res.data, CookiesNames.USER_SESSION);
    return res.data.access_token;
  }

  await deleteCookie(CookiesNames.USER_SESSION);
  return null;
}

export async function logoutAction(): Promise<{ success: boolean }> {
  // Best-effort server-side revoke (token attached from the cookie), then drop
  // the cookie regardless so the client is logged out even if the call fails.
  try {
    await serverSideFetch({
      end_Point: "/auth/logout",
      method: "POST",
      isAddAuthHeaders: true,
    });
  } catch {
    // ignore — we still clear the local session below
  }
  await deleteCookie(CookiesNames.USER_SESSION);
  return { success: true };
}

/** Read the current session for client bootstrap. Never returns the refresh token. */
export async function getSessionAction(): Promise<{
  user: PublicUser;
  accessToken: string;
} | null> {
  const session = (await getCookie(CookiesNames.USER_SESSION)) as UserSession | null;
  if (!session?.access_token || !session.user) return null;
  return { user: session.user, accessToken: session.access_token };
}
