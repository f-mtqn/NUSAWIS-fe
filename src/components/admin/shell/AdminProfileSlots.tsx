import { getAdminProfile } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import AdminUserMenu from "./AdminUserMenu";

/*
 * Server component pengambil profil admin. Dipisah sebagai "slot" agar
 * AdminShell (client) tetap bebas dari pengambilan data. getAdminProfile
 * di-cache per request, jadi dua slot ini hanya memicu satu panggilan.
 * Sesi admin divalidasi penuh di sini (di dalam <Suspense>), melengkapi proxy.
 */

export async function AdminUserMenuSlot() {
  await requireWorkspaceSession("admin");
  const profile = await getAdminProfile();
  return <AdminUserMenu profile={profile} />;
}

export async function AdminSidebarProfileSlot() {
  await requireWorkspaceSession("admin");
  const profile = await getAdminProfile();
  return (
    <div className="text-sm leading-snug">
      <p className="font-semibold text-ink">{profile.organization}</p>
      <p className="text-muted">
        {profile.name} · {profile.role}
      </p>
    </div>
  );
}

export function AdminSidebarProfileFallback() {
  return (
    <div aria-hidden="true" className="space-y-2">
      <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
      <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
    </div>
  );
}

export function AdminUserMenuFallback() {
  return <div aria-hidden="true" className="h-8 w-8 animate-pulse rounded-full bg-slate-200 sm:w-32 sm:rounded-lg" />;
}
