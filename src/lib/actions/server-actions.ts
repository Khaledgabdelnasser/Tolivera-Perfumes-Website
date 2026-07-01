// Server-only utility, NOT a Server Action. Marking this "use server" would
// register serverSideFetch as a client-callable RPC endpoint — effectively an
// open proxy that forwards arbitrary requests to BASE_URL with the user's
// session token attached (SSRF). Call it from server code only; "server-only"
// fails the build if it is imported into a client bundle.
import "server-only";

import { BASE_URL } from "@/constants";
import { revalidatePath } from "next/cache";
import { getCookie } from "@/lib/session/CookiesActions";
import { CookiesNames, type CustomError } from "../types";

// Re-exported so callers can keep importing the error shape from this module.
export type { CustomError };

interface IServerSideFetchParams {
  end_Point: string;
  method: "POST" | "GET" | "PATCH" | "PUT" | "DELETE";
  extraMethod?: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } };
  isAddAuthHeaders?: boolean;
  size?: string;
  data?: object;
  isFormData?: boolean;
  revalidate_path?: string;
  isSkip?: boolean; // If true, skip the fetch request
  isCashed?: boolean; // If true, cache the fetch request
  timeoutMs?: number; // Abort the request after this many ms. Default 12000 so a slow upstream can't hang the serverless function.
  headers?: Record<string, string>; // Extra headers merged on top of auto-generated ones (Authorization, Content-Type). Caller-provided keys win on conflict.
}

const DEFAULT_FETCH_TIMEOUT_MS = 12000;

/*
    *@description: This function is used to create headers for the fetch request.
    ?@param isAddAuthHeaders: boolean | undefined - If true, add authorization headers.
    ?@param isFormData: boolean | undefined - If true, set content type to form data.
    ?@param accessToken: string | undefined - The access token to be used for authorization.
    !@returns: HeadersInit - The headers object to be used in the fetch request.
*/
function createHeaders(
  isAddAuthHeaders: boolean | undefined,
  isFormData: boolean | undefined,
  accessToken: string | undefined
): HeadersInit {
  const headers: Record<string, string> = {};

  // Never set Content-Type for FormData — the runtime must add the multipart
  // boundary itself. Only JSON bodies get an explicit Content-Type.
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  // Attach auth only when requested AND a token actually exists.
  if (isAddAuthHeaders && accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  return headers;
}

// --------------------------------
export async function serverSideFetch<T>({
  end_Point,
  extraMethod,
  isAddAuthHeaders,
  data,
  method,
  isFormData,
  revalidate_path,
  isSkip,
  isCashed,
  timeoutMs,
  headers: extraHeaders,
}: IServerSideFetchParams): Promise<{
  data: T | null;
  message?: string;
  status?: number;
  error?: CustomError | null;
}> {
  // If isSkip is true, return early with a default response
  if (isSkip) {
    return {
      data: null,
      message: "Request skipped",
      status: 200,
      error: null,
    };
  }

  try {
    // Validate BASE_URL
    if (!BASE_URL) {
      console.error("BASE_URL is not defined. Please check your environment variables.");
      return {
        data: null,
        status: 500,
        message: "BASE_URL is not configured",
        error: {
          error: { message: "BASE_URL is not configured", errors: [] },
          status: 500,
          isError: true,
        },
      };
    }

    // Only read the (cookie-backed) session when auth is actually requested.
    // Reading cookies opts a route out of static rendering, so public, cacheable
    // fetches (e.g. nav categories) must avoid touching cookies entirely.
    const session = isAddAuthHeaders
      ? await getCookie(CookiesNames.USER_SESSION)
      : null;

    // Merge the caller's headers on top of the auto-generated ones so they
    // can override Content-Type, add Accept, etc. without us second-guessing.
    const headers: HeadersInit = {
      ...(createHeaders(
        isAddAuthHeaders,
        isFormData,
        session?.access_token
      ) as Record<string, string>),
      ...(extraHeaders ?? {}),
    };

    const fullUrl = BASE_URL + end_Point;

    // Caller can pass their own `cache` or `next` options via extraMethod (e.g. for
    // Next.js data cache with revalidate). Only apply the default when they didn't —
    // setting both `cache` and `next.revalidate` on the same fetch throws in Next.
    const callerSetCache =
      !!extraMethod && ("cache" in extraMethod || "next" in extraMethod);

    const response = await fetch(fullUrl, {
      method: method,
      headers: headers,
      credentials: "include", // Include cookies in cross-origin requests
      body: data
        ? isFormData
          ? (data as FormData)
          : JSON.stringify(data || {})
        : null,
      signal: AbortSignal.timeout(timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS),
      ...(callerSetCache
        ? {}
        : { cache: isCashed ? "force-cache" : "no-store" }),
      ...extraMethod,
    });

    if (response.ok && revalidate_path) {
      revalidatePath(revalidate_path);
    }

    // 204 No Content carries no body to parse.
    if (response.status === 204) {
      return { data: null, status: 204, message: "", error: null };
    }

    // Parse the body defensively: error responses (and some upstream 5xx pages)
    // can be empty or non-JSON, which would otherwise throw here.
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (response.ok) {
      return { data: body as T, status: response.status, message: "", error: null };
    }

    // Non-OK: preserve the backend's structured error (including field-level
    // errors) when present, instead of discarding it for a generic message.
    const fallbackMessage =
      response.statusText || `Request failed with status ${response.status}`;
    const error: CustomError =
      body && typeof body === "object" && "error" in body
        ? (body as CustomError)
        : {
            error: { message: fallbackMessage, errors: [] },
            status: response.status,
            isError: true,
          };

    return {
      data: null,
      status: response.status,
      message: error.error?.message || fallbackMessage,
      error,
    };
  } catch (error) {
    console.error(`[serverSideFetch] Error fetching ${BASE_URL}${end_Point}:`, error);

    // Provide detailed error information
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
   
    // Time Out Error Message
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    const isNetworkError = errorMessage.includes("fetch failed") || errorMessage.includes("ECONNREFUSED");

    return {
      data: null,
      status: isTimeout ? 504 : 500,
      message: isTimeout
        ? `Upstream timed out after ${timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS}ms: ${end_Point}`
        : isNetworkError
        ? `Network error: Unable to reach ${BASE_URL}. Please check if the server is running and accessible.`
        : errorMessage,
      error: {
        error: {
          message: isTimeout ? "Upstream timeout" : errorMessage,
          errors: [
            {
              field: "network",
              message: isTimeout
                ? "Upstream timeout"
                : isNetworkError
                ? "Server unreachable"
                : errorMessage,
            },
          ],
        },
        status: isTimeout ? 504 : 500,
        isError: true,
      },
    };
  }
}
