"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import PengelolaSidebar from "./PengelolaSidebar";
import PengelolaTopbar from "./PengelolaTopbar";
import PengelolaFooter from "./PengelolaFooter";

const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Kerangka responsif area Pengelola Wisata.
 * - Desktop (≥1024px): sidebar menempel (sticky) di kiri, footer selebar halaman.
 * - Mobile & Tablet: sidebar menjadi drawer dengan overlay.
 * Profil (menu akun & info pengelola) dikirim sebagai slot dari server component.
 */
export default function PengelolaShell({
  userMenu,
  sidebarHeader,
  children,
}: {
  userMenu: ReactNode;
  sidebarHeader: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeDrawer = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onChange);
    };
  }, [open, closeDrawer]);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-surface">
      <a
        href="#konten-pengelola"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Lewati ke konten
      </a>

      <PengelolaTopbar
        menuButtonRef={menuButtonRef}
        menuOpen={open}
        onToggleMenu={() => setOpen((v) => !v)}
        userMenu={userMenu}
      />

      <div className="flex min-h-[calc(100dvh-4rem)] flex-1">
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
            open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <PengelolaSidebar open={open} onClose={closeDrawer} header={sidebarHeader} />

        <main id="konten-pengelola" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>

      <PengelolaFooter />
    </div>
  );
}
