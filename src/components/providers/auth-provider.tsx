"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  getSessionAction,
  loginAction,
  logoutAction,
  refreshAction,
  registerAction,
  type AuthResult,
} from "@/lib/actions/auth-actions";
import { configureAuth, markRefreshPending, setToken } from "@/lib/auth/tokenManager";
import type { PublicUser } from "@/lib/types";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: PublicUser | null;
  isAuthenticated: boolean;
  /** True until the initial session bootstrap resolves. */
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Register a bootstrap gate *synchronously* during the first render so
  // clientFetch's getAccessToken() waits for the real token instead of racing
  // ahead with none. Lazy-init ref pattern (the once-only exception the
  // react-hooks/refs rule allows); tokenManager also guards re-entry.
  const gated = useRef<boolean | null>(null);
  if (gated.current == null) {
    gated.current = true;
    markRefreshPending();
  }

  const logout = useCallback(async () => {
    await logoutAction();
    setToken(null);
    setUser(null);
    router.refresh();
  }, [router]);

  // Wire on-demand refresh + centralized logout for clientFetch's 401 handler.
  useEffect(() => {
    configureAuth({ refresh: refreshAction, logout });
  }, [logout]);

  // Bootstrap the session once on mount. setToken() resolves the gate above.
  useEffect(() => {
    let active = true;
    (async () => {
      const session = await getSessionAction();
      if (!active) return;
      if (session) {
        setToken(session.accessToken);
        setUser(session.user);
      } else {
        setToken(null);
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await loginAction(email, password);
      if (res.ok) {
        setToken(res.accessToken);
        setUser(res.user);
        router.refresh();
      }
      return res;
    },
    [router],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await registerAction(input);
      if (res.ok) {
        setToken(res.accessToken);
        setUser(res.user);
        router.refresh();
      }
      return res;
    },
    [router],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
