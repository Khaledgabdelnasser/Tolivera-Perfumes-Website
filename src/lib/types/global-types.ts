
// Canonical cookie names. Use this enum instead of raw strings so a rename
// happens in one place and typos become compile errors.
export enum CookiesNames {
  USER_SESSION = "user_session",
}

// Options accepted by Next.js `cookies().set(name, value, options)`.
// Structurally compatible with `Partial<ResponseCookie>` from `next/headers`.
export interface CookieSetting {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  path?: string;
  domain?: string;
  maxAge?: number;
  expires?: Date;
}

// Canonical API error shape, shared by clientFetch and serverSideFetch so the
// two can't drift. Mirrors the backend's error envelope.
export interface CustomError {
  error: {
    message: string; // e.g. "invalid ..."
    requires_selection?: boolean;
    errors: {
      field: string; // e.g. "email" | "password"
      message: string; // e.g. "wrong email"
    }[];
    throttled?: boolean;
    wait_time_seconds?: number;
  };
  status: number;
  isError: boolean;
}