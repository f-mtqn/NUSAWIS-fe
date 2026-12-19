"use client";

import Link from "next/link";
import { Dropdown, dropdownItemClass } from "@/components/ui/Dropdown";
import { ADMIN_SECONDARY_NAV } from "@/lib/admin-navigation";
import type { AdminProfile } from "@/types/admin";
import LogoutButton from "@/components/shell/LogoutButton";
import { logoutAdminAction } from "@/services/auth/workspace-actions";
import AdminIcon from "./AdminIcon";

/** Tombol akun di topbar: "Sinta · ADMIN ▾" + menu Profil / Situs utama / Keluar. */
export default function AdminUserMenu({ profile }: { profile: AdminProfile }) {
  const initial = profile.name.charAt(0).toUpperCase();

  return (
    <Dropdown
      label={`Menu akun ${profile.name}`}
      triggerClassName="flex h-11 items-center gap-2 rounded-lg px-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary-soft aria-expanded:bg-primary-soft sm:px-2"
      trigger={
        <>
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-semibold text-white"
          >
            {initial}
          </span>
          <span className="hidden sm:inline">
            {profile.name} · {profile.role}
          </span>
          <AdminIcon name="chevronDown" className="h-4 w-4" />
        </>
      }
    >
      <>
          <div className="px-3 py-2.5">
            <p className="text-sm font-semibold text-ink">{profile.name}</p>
            <p className="text-xs text-muted">
              {profile.organization} · {profile.role}
            </p>
          </div>
          <div role="separator" className="my-1 h-px bg-slate-100" />
          {ADMIN_SECONDARY_NAV.map((item) =>
            item.kind === "logout" ? (
              <LogoutButton key={item.label} action={logoutAdminAction} role="menuitem" className={dropdownItemClass}>
                <AdminIcon name={item.icon} className="h-4 w-4 text-slate-500" />
                {item.label}
              </LogoutButton>
            ) : (
              <Link key={item.label} href={item.href} role="menuitem" className={dropdownItemClass}>
                <AdminIcon name={item.icon} className="h-4 w-4 text-slate-500" />
                {item.label}
              </Link>
            )
          )}
      </>
    </Dropdown>
  );
}
