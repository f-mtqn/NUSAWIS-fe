"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { ADMIN_HOME } from "@/lib/admin-navigation";
import AdminIcon from "./AdminIcon";

export default function AdminTopbar({
  menuButtonRef,
  menuOpen,
  onToggleMenu,
  userMenu,
}: {
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  menuOpen: boolean;
  onToggleMenu: () => void;
  userMenu: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 print:hidden border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="flex h-16 items-center gap-2 px-2 sm:px-4 lg:px-6">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-slate-100 lg:hidden"
        >
          <AdminIcon name="menu" className="h-6 w-6" />
        </button>

        <Link
          href={ADMIN_HOME}
          className="flex items-center gap-2 rounded-md px-1 py-1 text-lg font-bold tracking-tight text-ink"
        >
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-md bg-primary text-white">
            <AdminIcon name="logo" className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          NUSAWIS
          <span className="hidden rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary-strong sm:inline">
            Admin
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <Link
            href="/"
            className="hidden h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-primary transition-colors hover:bg-primary-soft sm:inline-flex"
          >
            <AdminIcon name="arrowLeft" className="h-4 w-4" />
            Situs utama
          </Link>
          {userMenu}
        </div>
      </div>
    </header>
  );
}
