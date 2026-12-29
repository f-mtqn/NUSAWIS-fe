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
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  // Panel Admin/Pengelola masuk & keluar lewat Server Action yang mengganti cookie sesi yang
  // sama, tanpa sepengetahuan provider ini. Jadi sesi dibaca ulang saat keluar/masuk area panel.
  const workspaceRole = workspaceRoleForPath(usePathname());
  const inWorkspace = workspaceRole !== null;
  const [user, setUser] = useState<UserOut | null>(null);
  const [loading, setLoading] = useState(true);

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
        if (!active) return; // area sudah berganti; jawaban lama tidak boleh menimpa yang baru
        setUser(me);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [inWorkspace]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      router.push(workspaceRole ? workspaceLoginHref(workspaceRole) : "/login");
    });
    return () => setUnauthorizedHandler(null);
  }, [router, workspaceRole]);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
      router.push("/");
      router.refresh();
    }
  }, [router]);

  const value = useMemo(
    () => ({ user, loading, setUser, refreshUser, logout }),
    [user, loading, refreshUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const noSubscription = () => () => {};

/**
 * Halaman di-stream, jadi sebagian baru aktif (hydrate) setelah status login terbaca. Selama
 * hydrate, status "belum diketahui" dikembalikan agar sama dengan HTML dari server.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider.");
  }
  return hydrated ? ctx : { ...ctx, user: null, loading: true };
}
