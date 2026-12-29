import { unstable_rethrow } from "next/navigation";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import AdminUserMenu from "./AdminUserMenu";

async function loadProfile() {
  try {
    return await requireWorkspaceSession("admin");
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function AdminUserMenuSlot() {
  const profile = await loadProfile();
  return profile ? <AdminUserMenu profile={profile} /> : <AdminUserMenuFallback />;
}

export async function AdminSidebarProfileSlot() {
  const profile = await loadProfile();
  if (!profile) return <AdminSidebarProfileFallback />;
  return (
    <div className="text-sm leading-snug">
      <p className="font-semibold text-ink">Admin Pemerintah</p>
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
