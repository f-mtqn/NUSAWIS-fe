import { Skeleton } from "@/components/ui/States";
import { getPengusahaProfile } from "@/services/pengusaha";
import PengusahaUserMenu from "./PengusahaUserMenu";

/** Slot server untuk menu akun di topbar Dashboard Usaha. */
export async function PengusahaUserMenuSlot() {
  const profile = await getPengusahaProfile();
  return <PengusahaUserMenu profile={profile} />;
}

export function PengusahaUserMenuFallback() {
  return (
    <div aria-hidden="true" className="flex h-11 w-20 items-center px-2">
      <Skeleton className="h-5 w-14" />
    </div>
  );
}

/** Slot server untuk identitas pemilik di kepala sidebar. */
export async function PengusahaSidebarProfileSlot() {
  const profile = await getPengusahaProfile();
  return (
    <div>
      <p className="text-base font-bold tracking-tight text-ink">Dashboard Usaha</p>
      <p className="mt-1 text-sm font-semibold text-ink">{profile.name} · Akun Wisatawan</p>
    </div>
  );
}

export function PengusahaSidebarProfileFallback() {
  return (
    <div aria-hidden="true" className="space-y-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-40" />
    </div>
  );
}
