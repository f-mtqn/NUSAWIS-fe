"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { PENGELOLA_HOME, PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";

/** Header atas area Pengelola Wisata: brand, tautan situs utama, dan menu akun. */
export default function PengelolaTopbar({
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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="flex h-16 min-w-0 items-center gap-1 px-2 sm:gap-2 sm:px-4 lg:px-6">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-controls="pengelola-sidebar"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink transition-colors hover:bg-slate-100 lg:hidden"
        >
          <AdminIcon name="menu" className="h-6 w-6" />
        </button>

        <Link
          href={PENGELOLA_HOME}
          className="flex min-w-0 shrink-0 items-center gap-2 rounded-md px-1 py-1 text-lg font-bold tracking-tight text-ink"
        >
          <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-primary text-white">
            <AdminIcon name="logo" className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          <span className="truncate">NUSAWIS</span>
        </Link>

        <div className="ml-auto flex min-w-0 items-center gap-0.5 sm:gap-2">
          <Link
            href={PENGELOLA_ROUTES.publicSite}
            className="inline-flex h-11 items-center gap-1 rounded-lg px-2 text-xs font-medium text-primary transition-colors hover:bg-primary-soft sm:gap-1.5 sm:px-3 sm:text-sm"
          >
            <AdminIcon name="arrowLeft" className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Situs utama</span>
          </Link>
          {userMenu}
        </div>
      </div>
    </header>
  );
}
