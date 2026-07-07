"use client";

import { BASE_URL } from "@/constants";
import {
    getAccessToken,
    refreshAccessToken,
    logoutNow,
} from "@/lib/auth/tokenManager";
import type { CustomError } from "@/lib/types";

// Re-exported so callers can keep importing the error shape from this module.
export type { CustomError };

// Abort a client request after this many ms so a stalled upstream can't hang
// the caller indefinitely (mirrors serverSideFetch's timeout).
const DEFAULT_CLIENT_FETCH_TIMEOUT_MS = 12000;

export interface FetchResult<T> {
    data: T | null;
    message?: string;
    status?: number;
    error?: CustomError | null;
    fromCache?: boolean;
    fromPending?: boolean;
}

interface IClientFetchParams {
    endpoint: string;
    method?: "POST" | "GET" | "PATCH" | "PUT" | "DELETE";
    data?: object;
    isFormData?: boolean;
    headers?: Record<string, string>;
    cacheTime?: number;
    skipCache?: boolean;
    includeAuth?: boolean;
    timeoutMs?: number; // Abort the request after this many ms. Default 12000.
}

interface CacheEntry<T> {
    data: T;
    timestamp: number;
    expiry: number;
}

class APICache {
    private memoryCache = new Map<string, CacheEntry<unknown>>();
    private pendingRequests = new Map<string, Promise<unknown>>(); // Track pending requests
    // Upper bound on cached entries. The Map is kept in least-recently-used
    // order so the oldest entries are evicted first once this cap is exceeded,
    // preventing unbounded memory growth on long sessions that hit many
    // distinct endpoints.
    private maxSize = 200;

    set<T>(key: string, data: T, cacheTime: number = 5 * 60 * 1000): void {
        const now = Date.now();
        // Re-inserting moves the key to the newest (most-recently-used) slot.
        if (this.memoryCache.has(key)) this.memoryCache.delete(key);
        this.memoryCache.set(key, {
            data,
            timestamp: now,
            expiry: now + cacheTime,
        });
        // Evict least-recently-used entries past the cap.
        while (this.memoryCache.size > this.maxSize) {
            const oldestKey = this.memoryCache.keys().next().value;
            if (oldestKey === undefined) break;
            this.memoryCache.delete(oldestKey);
        }
    }

    get<T>(key: string): T | null {
        const entry = this.memoryCache.get(key);
        if (!entry) return null;

        if (Date.now() > entry.expiry) {
            this.memoryCache.delete(key);
            return null;
        }

        // Mark as recently used (move to newest slot) for LRU eviction.
        this.memoryCache.delete(key);
        this.memoryCache.set(key, entry);

        return entry.data as T;
    }

    clear(): void {
        this.memoryCache.clear();
        this.pendingRequests.clear();
    }

    delete(key: string): void {
        this.memoryCache.delete(key);
        this.pendingRequests.delete(key);
    }
    // Get all keys matching a pattern
    getKeysMatching(pattern: string): string[] {
        return Array.from(this.memoryCache.keys()).filter(key => key.includes(pattern));
    }

    getStats() {
        return {
            cacheSize: this.memoryCache.size,
            pendingRequests: this.pendingRequests.size,
            cacheKeys: Array.from(this.memoryCache.keys()),
            pendingKeys: Array.from(this.pendingRequests.keys()),
        };
    }

    hasPendingRequest(key: string): boolean {
        return this.pendingRequests.has(key);
    }

    getPendingRequest<T>(key: string): Promise<T> | null {
        return (this.pendingRequests.get(key) as Promise<T> | undefined) || null;
    }

    setPendingRequest<T>(key: string, promise: Promise<T>): void {
        this.pendingRequests.set(key, promise);

        // Clean up when promise resolves/rejects
        promise
            .finally(() => {
                this.pendingRequests.delete(key);
            });
    }
}

const apiCache = new APICache();

function debounce<Args extends unknown[]>(
    func: (...args: Args) => void,
    wait: number
): (...args: Args) => void {
    let timeout: ReturnType<typeof setTimeout>;
    return (...args: Args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

export async function clientFetch<T>({
    endpoint,
    method = "GET",
    data,
    isFormData,
    headers = {},
    cacheTime = 5 * 60 * 1000,
    skipCache = false,
    includeAuth = false,
    timeoutMs,
}: IClientFetchParams): Promise<FetchResult<T>> {
    // Include `includeAuth` in the key so an authenticated response and an
    // anonymous response to the same endpoint can never collide in the cache.
    const cacheKey = `${method}:${endpoint}:${includeAuth ? "auth" : "anon"}:${JSON.stringify(data || {})}`;

    // Check cache first for GET requests
    if (method === "GET" && !skipCache) {
        const cachedData = apiCache.get<T>(cacheKey);
        if (cachedData) {
            return {
                data: cachedData,
                status: 200,
                fromCache: true,
                error: null,
            };
        }
    }

    if (apiCache.hasPendingRequest(cacheKey)) {
        const pending = apiCache.getPendingRequest<FetchResult<T>>(cacheKey);
        if (pending) {
            try {
                // Forward the in-flight request's FULL result (status + error),
                // not just its data. Returning a hardcoded { status: 200,
                // error: null } here would mask a failed request from every
                // deduped caller, reporting null data as a success.
                const pendingResult = await pending;
                return { ...pendingResult, fromPending: true };
            } catch { }
        }
    }
    // Create new request
    const requestPromise = performFetch<T>({
        endpoint,
        method,
        data,
        isFormData,
        headers,
        cacheKey,
        cacheTime,
        skipCache,
        includeAuth,
        timeoutMs,
    });

    // Track pending request for GET methods
    if (method === "GET" && !skipCache) {
        apiCache.setPendingRequest(cacheKey, requestPromise);
    }

    return requestPromise;
}

// Separate function to perform actual fetch
async function performFetch<T>({
    endpoint,
    method,
    data,
    isFormData,
    headers,
    cacheKey,
    cacheTime,
    skipCache,
    includeAuth,
    timeoutMs,
    retried = false,
}: {
    endpoint: string;
    method: string;
    data?: object;
    isFormData?: boolean;
    headers: Record<string, string>;
    cacheKey: string;
    cacheTime: number;
    skipCache: boolean;
    includeAuth?: boolean;
    timeoutMs?: number;
    retried?: boolean;
}): Promise<FetchResult<T>> {
    try {
        const requestHeaders: HeadersInit = {
            ...headers,
        };

        if (!isFormData) {
            requestHeaders["Content-Type"] = "application/json";
        }

        let accessToken: string | null = null;
        if (includeAuth) {
            try {
                accessToken = await getAccessToken();
                if (accessToken) {
                    requestHeaders["Authorization"] = `Bearer ${accessToken}`;
                }
            } catch (authError) {
                console.warn("Failed to get authentication token:", authError);
            }
        }

        const response = await fetch(BASE_URL + endpoint, {
            method,
            headers: requestHeaders,
            body: data
                ? isFormData
                    ? (data as FormData)
                    : JSON.stringify(data)
                : null,
            signal: AbortSignal.timeout(timeoutMs ?? DEFAULT_CLIENT_FETCH_TIMEOUT_MS),
        });

        // 401/403 on an authenticated request means our access token was
        // rejected. Try a single refresh-and-retry; if the refresh itself
        // fails (token invalidated server-side, user blocked), log out
        // immediately rather than waiting for the next throttled refresh.
        if (
            includeAuth &&
            !retried &&
            (response.status === 401 || response.status === 403)
        ) {
            const newToken = await refreshAccessToken();
            if (newToken && newToken !== accessToken) {
                return performFetch<T>({
                    endpoint,
                    method,
                    data,
                    isFormData,
                    headers,
                    cacheKey,
                    cacheTime,
                    skipCache,
                    includeAuth,
                    timeoutMs,
                    retried: true,
                });
            }
            // Refresh didn't yield a usable new token → backend has revoked
            // the session. Purge any cached authed responses, then trigger
            // logout (deduped across concurrent 401s) and fall through so the
            // caller still gets a response object.
            apiCache.clear();
            logoutNow();
        }

        const result = await response.json();

        if (response.ok) {
            // Cache successful GET requests
            if (method === "GET" && !skipCache) {
                apiCache.set(cacheKey, result, cacheTime);
            }

            return {
                data: result,
                status: response.status,
                message: "",
                error: null,
                fromCache: false,
            };
        } else {
            return {
                data: null,
                status: response.status,
                message: response.statusText,
                error: result,
                fromCache: false,
            };
        }
    } catch (error) {
        // Only log endpoint/error detail outside production to avoid aiding
        // endpoint enumeration from the browser console in prod.
        if (process.env.NODE_ENV !== "production") {
            console.error(`[clientFetch] Error fetching ${BASE_URL}${endpoint}:`, error);
        }

        // AbortSignal.timeout surfaces as a TimeoutError (AbortError on older
        // runtimes); treat it as a 504 so callers can tell it apart from a
        // generic network failure.
        const isTimeout =
            error instanceof Error &&
            (error.name === "TimeoutError" || error.name === "AbortError");
        const errorMessage = error instanceof Error ? error.message : "Network error";
        const isNetworkError =
            errorMessage.includes("fetch failed") || errorMessage.includes("ECONNREFUSED");

        return {
            data: null,
            status: isTimeout ? 504 : 500,
            message: isTimeout
                ? `Request timed out after ${timeoutMs ?? DEFAULT_CLIENT_FETCH_TIMEOUT_MS}ms`
                : isNetworkError
                    ? `Unable to reach ${BASE_URL}. Please check your connection.`
                    : errorMessage,
            error: {
                error: {
                    message: isTimeout ? "Request timeout" : errorMessage,
                    errors: [{
                        field: "network",
                        message: isTimeout
                            ? "Request timeout"
                            : isNetworkError
                                ? "Server unreachable"
                                : errorMessage,
                    }],
                },
                status: isTimeout ? 504 : 500,
                isError: true,
            },
            fromCache: false,
        };
    }
}


// Specialized functions for your use cases. The CMS category/search payloads
// are loosely shaped and consumed in several components; typing them is tracked
// separately, so the `any` here is a deliberate, narrowly-scoped exception
// rather than a file-wide disable.
export const fetchCategories = async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return clientFetch<any[]>({
        endpoint: "/core/categories/tour-categories/",
        cacheTime: 60 * 60 * 1000, // Cache for 1 hour
    });
};

export const fetchSearchResults = async (categoryId: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return clientFetch<any>({
        endpoint: `/core/search/?categories=${encodeURIComponent(categoryId)}`,
        cacheTime: 2 * 60 * 1000, // Cache for 2 minutes
    });
};

// Export cache instance for manual cache management
export { apiCache, debounce };