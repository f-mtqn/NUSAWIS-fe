import { Skeleton } from "@/components/ui/States";
import { getPengelolaProfile } from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import PengelolaUserMenu from "./PengelolaUserMenu";

/** Slot server untuk menu akun di topbar (profil dibaca dari service layer). */
export async function PengelolaUserMenuSlot() {
  await requireWorkspaceSession("pengelola");
  const profile = await getPengelolaProfile();
  return <PengelolaUserMenu profile={profile} />;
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
  await requireWorkspaceSession("pengelola");
  const profile = await getPengelolaProfile();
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
