"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Kerangka responsif seluruh halaman admin.
 * - Desktop (≥1024px): sidebar menempel (sticky) di kiri.
 * - Mobile & Tablet: sidebar menjadi drawer geser dengan overlay.
 * Bagian yang bergantung profil (menu akun, info instansi) dikirim sebagai slot
 * dari server component, sehingga shell ini tidak mengambil data sendiri.
 */
export default function AdminShell({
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

    // Kunci scroll halaman selama drawer terbuka
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    // Jika layar diperlebar ke desktop, drawer tidak lagi relevan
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
    // overflow-x-clip (bukan hidden) agar elemen sticky tetap berfungsi
    <div className="min-h-dvh overflow-x-clip bg-surface print:min-h-0 print:bg-white">
      <a
        href="#konten-admin"
        className="sr-only print:hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Lewati ke konten
      </a>

      <AdminTopbar
        menuButtonRef={menuButtonRef}
        menuOpen={open}
        onToggleMenu={() => setOpen((v) => !v)}
        userMenu={userMenu}
      />

      <div className="flex">
        {/* Overlay drawer (mobile & tablet saja) */}
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] transition-opacity lg:hidden print:hidden ${
            open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <AdminSidebar open={open} onClose={closeDrawer} header={sidebarHeader} />

        <main id="konten-admin" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
