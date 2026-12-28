import { unstable_rethrow } from "next/navigation";
import { Skeleton } from "@/components/ui/States";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import PengelolaUserMenu from "./PengelolaUserMenu";

/**
 * Identitas dari sesi yang divalidasi backend (GET /users/me, di-cache per request).
 * Null bila backend tidak terjangkau: shell tetap tampil, error ditampilkan halaman.
 */
async function loadProfile() {
  try {
    return await requireWorkspaceSession("pengelola");
  } catch (error) {
    unstable_rethrow(error); // redirect ke halaman masuk
    return null;
  }
}

/** Slot server untuk menu akun di topbar. */
export async function PengelolaUserMenuSlot() {
  const profile = await loadProfile();
  return profile ? <PengelolaUserMenu profile={profile} /> : <PengelolaUserMenuFallback />;
}

export function PengelolaUserMenuFallback() {
  return (
    <div aria-hidden="true" className="flex h-11 w-20 items-center px-2">
      <Skeleton className="h-5 w-14" />
    </div>
  );
}

/** Slot server untuk identitas pengelola di kepala sidebar. */
export async function PengelolaSidebarProfileSlot() {
  const profile = await loadProfile();
  if (!profile) return <PengelolaSidebarProfileFallback />;
  return (
    <div>
      <p className="text-base font-bold tracking-tight text-ink">Pengelola Wisata</p>
      <p className="mt-1 text-sm font-semibold text-ink">
        {profile.name} · Pengelola wisata
      </p>
    </div>
  );
}

export function PengelolaSidebarProfileFallback() {
  return (
    <div aria-hidden="true" className="space-y-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-4 w-36" />
    </div>
  );
}
