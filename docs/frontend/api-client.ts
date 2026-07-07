/**
 * Frontend API client for the e-commerce backend.
 * Copy this file into your frontend project (React/Vue/anything) as-is.
 *
 * Mirrors the backend contracts:
 *  - errors:    src/common/utils/error-response.util.ts  (ApiErrorBody)
 *  - pagination: src/common/utils/paginate.util.ts        ({ count, next, previous, results })
 * Keep them in sync if the backend shapes change.
 */

// ---------------------------------------------------------------------------
// Response contracts
// ---------------------------------------------------------------------------

/** Every failed request returns exactly this body, regardless of the cause. */
export interface ApiErrorBody {
  status_code: number;
  message: string;
  /** field-level validation messages, keyed by snake_case field name */
  errors?: Record<string, string[]>;
  path: string;
  timestamp: string;
}

/** Every paginated list endpoint returns this envelope. */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  user: { id: string; email: string; name: string; role: 'CUSTOMER' | 'ADMIN' };
}

export function isApiErrorBody(data: unknown): data is ApiErrorBody {
  const body = data as ApiErrorBody;
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof body.status_code === 'number' &&
    typeof body.message === 'string'
  );
}

// ---------------------------------------------------------------------------
// ApiError — what apiFetch throws; everything you need to render the failure
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  constructor(public readonly body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiError';
  }

  get status(): number {
    return this.body.status_code;
  }

  /** True when the body carries per-field validation messages. */
  get isValidationError(): boolean {
    return this.body.errors !== undefined;
  }

  /** All messages for one form field, e.g. fieldErrors('email'). */
  fieldErrors(field: string): string[] {
    return this.body.errors?.[field] ?? [];
  }

  /** First message for one form field — handy for single-line form hints. */
  firstFieldError(field: string): string | undefined {
    return this.body.errors?.[field]?.[0];
  }
}

// ---------------------------------------------------------------------------
// apiFetch — thin fetch wrapper: parses errors into ApiError, types successes
// ---------------------------------------------------------------------------

const API_BASE_URL = 'http://localhost:3000/api'; // move to your env config

let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      // For FormData (image uploads) let the browser set multipart/form-data with the
      // correct boundary itself — forcing application/json would corrupt the request.
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      ...init.headers,
    },
  });

  // 204 or empty body
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      isApiErrorBody(data)
        ? data
        : {
            status_code: response.status,
            message: response.statusText || 'Request failed',
            path,
            timestamp: new Date().toISOString(),
          },
    );
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// Usage examples
// ---------------------------------------------------------------------------

interface Product {
  id: string;
  name: string;
  slug: string;
  /** integer minor units, e.g. 1999 = $19.99 */
  price: number;
  rating_avg: number;
  rating_count: number;
  images: string[];
}

/** Paginated list — follow `next` until it is null. */
export async function exampleListProducts() {
  const page = await apiFetch<Paginated<Product>>('/products?sort=price_asc&limit=20');
  console.log(`showing ${page.results.length} of ${page.count}`);
  if (page.next) {
    // `next` is an absolute URL: fetch(page.next) or extract the query string
  }
  return page;
}

/** Form submit — bind per-field validation messages to inputs. */
export async function exampleRegister(form: { email: string; password: string; name: string }) {
  try {
    const auth = await apiFetch<AuthTokens>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    setAccessToken(auth.access_token);
    return { ok: true as const, user: auth.user };
  } catch (error) {
    if (error instanceof ApiError && error.isValidationError) {
      // e.g. { email: ["email must be an email"], password: ["password must be longer..."] }
      return { ok: false as const, fieldErrors: error.body.errors! };
    }
    if (error instanceof ApiError && error.status === 409) {
      return { ok: false as const, fieldErrors: { email: ['Email already registered'] } };
    }
    throw error; // network failure or unexpected 500 — surface to a global handler
  }
}

/**
 * Multipart upload — image-bearing admin writes send FormData, not JSON.
 * Append each gallery file under the same `images` field; text fields go as strings.
 * (apiFetch omits the JSON Content-Type automatically when the body is FormData.)
 */
export async function exampleCreateProduct(
  fields: { name: string; slug: string; price: number; quantity: number },
  images: File[],
) {
  const form = new FormData();
  form.append('name', fields.name);
  form.append('slug', fields.slug);
  form.append('price', String(fields.price)); // numbers/booleans are sent as strings
  form.append('quantity', String(fields.quantity));
  for (const file of images) form.append('images', file); // repeat the field per file
  return apiFetch<Product>('/products', { method: 'POST', body: form });
}

/** Global handling — e.g. trigger token refresh on 401. */
export async function exampleGlobalHandling<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // POST /auth/refresh with { refresh_token }, then setAccessToken(...) and retry once
    }
    throw error;
  }
}
