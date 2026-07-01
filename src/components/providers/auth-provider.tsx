"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { configureAuth, markRefreshPending, setToken } from "@/lib/auth/tokenManager";
import { apiCache } from "@/lib/actions/clientFetch";
import {
  getSessionAction,
  loginAction,
  logoutAction,
  refreshAction,
  registerAction,
  type AuthResult,
} from "@/lib/actions/auth-actions";
import type { PublicUser } from "@/lib/types";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: PublicUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  /** Update the in-memory user after a profile edit. */
  updateUser: (user: PublicUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Open the bootstrap gate synchronously on first render (before children
  // render) so clientFetch can't race ahead with a stale token before the
  // session below is resolved. Uses the sanctioned lazy-init ref pattern;
  // markRefreshPending() is itself idempotent.
  const bootstrapStarted = useRef<boolean | null>(null);
  if (bootstrapStarted.current == null) {
    bootstrapStarted.current = true;
    markRefreshPending();
  }

  const applyLoggedOut = useCallback(() => {
    setToken(null);
    setUser(null);
    setStatus("unauthenticated");
    apiCache.clear();
  }, []);

  useEffect(() => {
    // Let clientFetch's 401 handler reuse our refresh + a centralized logout.
    configureAuth({
      refresh: refreshAction,
      logout: async () => {
        await logoutAction().catch(() => {});
        applyLoggedOut();
      },
    });

    let active = true;
    (async () => {
      const session = await getSessionAction();
      if (!active) return;
      if (session) {
        setToken(session.accessToken); // also resolves the bootstrap gate
        setUser(session.user);
        setStatus("authenticated");
      } else {
        setToken(null); // resolves the gate with no token
        setStatus("unauthenticated");
      }
    })();

    return () => {
      active = false;
    };
  }, [applyLoggedOut]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginAction(email, password);
    if (res.ok) {
      setToken(res.accessToken);
      setUser(res.user);
      setStatus("authenticated");
      // TODO (commerce phase): merge guest cart + wishlist into the account.
    }
    return res;
  }, []);

  const register = useCallback(
    async (input: { name: string; email: string; password: string }) => {
      const res = await registerAction(input);
      if (res.ok) {
        setToken(res.accessToken);
        setUser(res.user);
        setStatus("authenticated");
      }
      return res;
    },
    []
  );

  const logout = useCallback(async () => {
    await logoutAction().catch(() => {});
    applyLoggedOut();
  }, [applyLoggedOut]);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        isAuthenticated: status === "authenticated",
        login,
        register,
        logout,
        updateUser: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an <AuthProvider>");
  }
  return ctx;
}
