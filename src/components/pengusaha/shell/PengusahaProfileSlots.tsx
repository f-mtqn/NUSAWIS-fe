import { unstable_rethrow } from "next/navigation";
import { Skeleton } from "@/components/ui/States";
import { requireBusinessUser } from "@/services/pengusaha";
import PengusahaUserMenu from "./PengusahaUserMenu";

/** Null bila backend tidak terjangkau: shell tetap tampil, error ditampilkan halaman. */
async function loadUser() {
  try {
    return await requireBusinessUser();
  } catch (error) {
    unstable_rethrow(error); // redirect ke halaman masuk
    return null;
  }
}

/** Slot server untuk menu akun di topbar Dashboard Usaha. */
export async function PengusahaUserMenuSlot() {
  const user = await loadUser();
  return user ? <PengusahaUserMenu user={user} /> : <PengusahaUserMenuFallback />;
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
  const user = await loadUser();
  if (!user) return <PengusahaSidebarProfileFallback />;
  return (
    <div>
      <p className="text-base font-bold tracking-tight text-ink">Dashboard Usaha</p>
      <p className="mt-1 text-sm font-semibold text-ink">{user.name} · Akun Wisatawan</p>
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
