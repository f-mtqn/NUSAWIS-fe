"use client";

import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { useAuth } from "@/components/auth/AuthProvider";
import LogoutButton from "@/components/shell/LogoutButton";
import { Dropdown, dropdownItemClass } from "@/components/ui/Dropdown";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import type { UserOut } from "@/types/auth";

/** Tombol akun topbar: "Rani ▾" + menu profil / situs utama / keluar. */
export default function PengusahaUserMenu({ user }: { user: UserOut }) {
  const { logout } = useAuth();
  return (
    <Dropdown
      label={`Menu akun ${user.name}`}
      triggerClassName="flex h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-primary transition-colors hover:bg-primary-soft aria-expanded:bg-primary-soft"
      trigger={
        <>
          <span className="max-w-24 truncate">{user.name}</span>
          <AdminIcon name="chevronDown" className="h-4 w-4 shrink-0" />
        </>
      }
    >
      <>
        <div className="px-3 py-2.5">
          <p className="text-sm font-semibold text-ink">{user.name}</p>
          <p className="text-xs text-muted">{user.email}</p>
        </div>
        <div role="separator" className="my-1 h-px bg-slate-100" />
        <Link href={PENGUSAHA_ROUTES.account} role="menuitem" className={dropdownItemClass}>
          <AdminIcon name="user" className="h-4 w-4 text-slate-500" />
          Profil akun
        </Link>
        <Link href={PENGUSAHA_ROUTES.publicSite} role="menuitem" className={dropdownItemClass}>
          <AdminIcon name="arrowLeft" className="h-4 w-4 text-slate-500" />
          Kembali ke situs utama
        </Link>
        <LogoutButton action={logout} role="menuitem" className={dropdownItemClass}>
          <AdminIcon name="logout" className="h-4 w-4 text-slate-500" />
          Keluar
        </LogoutButton>
      </>
    </Dropdown>
  );
}
