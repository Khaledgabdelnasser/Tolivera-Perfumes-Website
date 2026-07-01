import { describe, it, expect, vi, afterEach } from "vitest";

import { apiCache, debounce, clientFetch } from "@/lib/actions/clientFetch";

afterEach(() => {
  apiCache.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("APICache", () => {
  it("stores and retrieves a value", () => {
    apiCache.set("k", { x: 1 });
    expect(apiCache.get("k")).toEqual({ x: 1 });
  });

  it("returns null and evicts after the entry expires", () => {
    vi.useFakeTimers();
    apiCache.set("k", { x: 1 }, 50);
    vi.advanceTimersByTime(100);
    expect(apiCache.get("k")).toBeNull();
  });

  it("deletes a single key", () => {
    apiCache.set("k", 1);
    apiCache.delete("k");
    expect(apiCache.get("k")).toBeNull();
  });

  it("evicts least-recently-used entries past the size cap", () => {
    for (let i = 0; i < 205; i++) apiCache.set(`k${i}`, i);
    // Oldest entries are evicted once the 200-entry cap is exceeded.
    expect(apiCache.get("k0")).toBeNull();
    expect(apiCache.get("k4")).toBeNull();
    expect(apiCache.get("k204")).toBe(204);
  });

  it("finds keys matching a pattern", () => {
    apiCache.set("GET:/users/1", 1);
    apiCache.set("GET:/users/2", 2);
    apiCache.set("GET:/posts/1", 3);
    expect(apiCache.getKeysMatching("/users/").sort()).toEqual([
      "GET:/users/1",
      "GET:/users/2",
    ]);
  });
});

describe("clientFetch request dedup", () => {
  it("forwards the failed result to deduped callers instead of a fake 200", async () => {
    const errorBody = {
      error: { message: "boom", errors: [] },
      status: 500,
      isError: true,
    };
    // A single in-flight fetch that both concurrent callers should share.
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Server Error",
      json: async () => errorBody,
    });
    vi.stubGlobal("fetch", fetchMock);

    // Fire two identical GETs synchronously: the second must dedupe onto the
    // first's pending promise.
    const [a, b] = await Promise.all([
      clientFetch({ endpoint: "/x" }),
      clientFetch({ endpoint: "/x" }),
    ]);

    // The underlying request ran exactly once...
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // ...and the deduped caller sees the real failure, not a masked success.
    expect(a.status).toBe(500);
    expect(b.status).toBe(500);
    expect(b.error).toEqual(errorBody);
    expect(b.data).toBeNull();
    expect(b.fromPending).toBe(true);
  });
});

describe("clientFetch timeout", () => {
  it("maps an aborted/timed-out request to a 504", async () => {
    const timeoutErr = Object.assign(new Error("The operation timed out."), {
      name: "TimeoutError",
    });
    const fetchMock = vi.fn().mockRejectedValue(timeoutErr);
    vi.stubGlobal("fetch", fetchMock);

    const res = await clientFetch({ endpoint: "/slow", timeoutMs: 10 });

    expect(res.status).toBe(504);
    expect(res.data).toBeNull();
    expect(res.error?.error.message).toBe("Request timeout");
  });
});

describe("debounce", () => {
  it("invokes the function once with the latest args after the wait", () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced("a");
    debounced("b");
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("b");
  });
});
