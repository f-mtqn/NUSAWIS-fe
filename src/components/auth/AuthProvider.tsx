"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { workspaceLoginHref, workspaceRoleForPath } from "@/lib/workspace-auth";
import { setUnauthorizedHandler } from "@/services/api";
import { getMe, logout as apiLogout } from "@/services/auth";
import type { UserOut } from "@/types/auth";

interface AuthContextValue {
  user: UserOut | null;
  loading: boolean;
  setUser: (user: UserOut | null) => void;
  refreshUser: () => Promise<UserOut | null>;
  logout: () => Promise<void>;
  loggingOut: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const workspaceRole = workspaceRoleForPath(usePathname());
  const inWorkspace = workspaceRole !== null;
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const me = await getMe();
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getMe()
      .catch(() => null)
      .then((me) => {
        if (!active) return;
        setUser(me);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [workspaceRole]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      router.push(workspaceRole ? workspaceLoginHref(workspaceRole) : "/login");
    });
    return () => setUnauthorizedHandler(null);
  }, [router, workspaceRole]);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await apiLogout();
    } finally {
      setLoggingOut(false);
      setUser(null);
      router.push("/");
      router.refresh();
    }
  }, [router]);

  const visibleUser = inWorkspace || user?.role === "USER" ? user : null;

  const value = useMemo(
    () => ({ user: visibleUser, loading, setUser, refreshUser, logout, loggingOut }),
    [visibleUser, loading, refreshUser, logout, loggingOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const noSubscription = () => () => {};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }
  return hydrated ? ctx : { ...ctx, user: null, loading: true };
}
