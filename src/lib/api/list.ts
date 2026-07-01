/**
 * Client-safe extractor for paginated list bodies (mirrors the server-side
 * `extractList` in catalog.ts, without the `server-only` import so it can run in
 * client components). Accepts `{ results }`, `{ data }`, or a bare array.
 */
export function pickList<T>(body: unknown): T[] {
  if (Array.isArray(body)) return body as T[];
  if (body && typeof body === "object") {
    const env = body as { results?: unknown; data?: unknown };
    if (Array.isArray(env.results)) return env.results as T[];
    if (Array.isArray(env.data)) return env.data as T[];
  }
  return [];
}
