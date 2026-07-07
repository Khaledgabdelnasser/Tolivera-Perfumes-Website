import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  setToken,
  getAccessToken,
  markRefreshPending,
  refreshAccessToken,
  configureAuth,
  isRefreshing,
} from "@/lib/auth/tokenManager";

describe("tokenManager", () => {
  beforeEach(() => {
    // Reset the module-singleton to a known state between tests.
    setToken(null);
  });

  it("returns the current token after setToken", async () => {
    setToken("token-1");
    expect(await getAccessToken()).toBe("token-1");
  });

  it("bootstrap gate holds getAccessToken until the token is known", async () => {
    markRefreshPending();
    const pending = getAccessToken(); // awaits the bootstrap promise
    setToken("bootstrapped"); // resolves the gate
    expect(await pending).toBe("bootstrapped");
  });

  it("dedupes concurrent refreshes into a single underlying call", async () => {
    const refresh = vi.fn().mockResolvedValue("refreshed");
    configureAuth({ refresh, logout: vi.fn() });

    const [a, b] = await Promise.all([
      refreshAccessToken(),
      refreshAccessToken(),
    ]);

    expect(a).toBe("refreshed");
    expect(b).toBe("refreshed");
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(isRefreshing()).toBe(false);
  });
});
