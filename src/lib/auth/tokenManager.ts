"use client";

let currentToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

// Bootstrap gate: a promise set up *synchronously* during AuthProvider render,
// resolved later (in AuthProvider's useEffect) once we know the real token.
// clientFetch awaits this so it can't race ahead with a stale token before
// the initial /refresh-token call has been registered.
let bootstrapPromise: Promise<string | null> | null = null;
let resolveBootstrap: ((t: string | null) => void) | null = null;
let bootstrapTimeout: ReturnType<typeof setTimeout> | null = null;

const BOOTSTRAP_TIMEOUT_MS = 4000;

type RefreshFn = () => Promise<string | null>;
type LogoutFn = () => void | Promise<void>;
let configuredRefresh: RefreshFn | null = null;
let configuredLogout: LogoutFn | null = null;

function clearBootstrap(token: string | null) {
  if (resolveBootstrap) {
    resolveBootstrap(token);
    resolveBootstrap = null;
  }
  bootstrapPromise = null;
  if (bootstrapTimeout) {
    clearTimeout(bootstrapTimeout);
    bootstrapTimeout = null;
  }
}

export function setToken(token: string | null) {
  currentToken = token;
  if (bootstrapPromise) clearBootstrap(token);
}

// Called synchronously during AuthProvider render. Pure module-state mutation —
// DO NOT trigger Server Actions or React updates from here.
export function markRefreshPending() {
  if (bootstrapPromise) return;
  bootstrapPromise = new Promise<string | null>((resolve) => {
    resolveBootstrap = resolve;
  });
  // Safety net: don't hang clientFetch forever if the effect never registers
  // a refresh (component unmounts, network stalls, etc.).
  bootstrapTimeout = setTimeout(() => {
    if (bootstrapPromise) clearBootstrap(currentToken);
  }, BOOTSTRAP_TIMEOUT_MS);
}

export function startTokenRefresh(promise: Promise<string | null>) {
  refreshPromise = promise;
  promise
    .then((token) => {
      currentToken = token;
      refreshPromise = null;
      if (bootstrapPromise) clearBootstrap(token);
    })
    .catch(() => {
      refreshPromise = null;
      if (bootstrapPromise) clearBootstrap(currentToken);
    });
}

export async function getAccessToken(): Promise<string | null> {
  if (bootstrapPromise) return bootstrapPromise;
  if (refreshPromise) return refreshPromise;
  return currentToken;
}

export function isRefreshing(): boolean {
  return refreshPromise !== null || bootstrapPromise !== null;
}

// Wire the manager so on-demand refreshes (from clientFetch's 401 handler)
// can reuse AuthProvider's refresh logic and centralized logout.
export function configureAuth(opts: { refresh: RefreshFn; logout: LogoutFn }) {
  configuredRefresh = opts.refresh;
  configuredLogout = opts.logout;
}

// Trigger a refresh on demand. Concurrent callers share a single in-flight
// refresh — this is what makes the 401-retry pattern safe under parallel
// requests.
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  if (!configuredRefresh) return currentToken;
  const p = configuredRefresh();
  startTokenRefresh(p);
  return p;
}

// Single shot — multiple 401s in flight should not all redirect. The flag is
// reset once the logout settles so a later session (e.g. the user logs back in
// without a full reload) can still be logged out, and so a failed logout can be
// retried instead of being permanently blocked.
let loggingOut = false;
export function logoutNow() {
  if (loggingOut) return;
  loggingOut = true;
  if (configuredLogout) {
    Promise.resolve(configuredLogout())
      .catch(() => {})
      .finally(() => {
        loggingOut = false;
      });
  } else {
    loggingOut = false;
  }
}
