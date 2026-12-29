"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import WorkspaceSidebar from "./WorkspaceSidebar";
import WorkspaceTopbar from "./WorkspaceTopbar";
import WorkspaceFooter from "./WorkspaceFooter";
import type { WorkspaceNavItem } from "@/lib/workspace-navigation";

const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Kerangka responsif area kerja (Pengelola Wisata & Dashboard Usaha).
 * - Desktop (≥1024px): sidebar menempel (sticky) di kiri, footer selebar halaman.
 * - Mobile & Tablet: sidebar menjadi drawer dengan overlay.
 * Profil (menu akun & identitas area) dikirim sebagai slot dari server component.
 */
export default function WorkspaceShell({
  homeHref,
  nav,
  secondaryNav,
  sidebarId,
  contentId,
  drawerTitle,
  sidebarAriaLabel,
  primaryNavLabel,
  secondaryNavLabel,
  userMenu,
  sidebarHeader,
  logoutAction,
  children,
}: {
  homeHref: string;
  nav: WorkspaceNavItem[];
  secondaryNav: WorkspaceNavItem[];
  sidebarId: string;
  contentId: string;
  drawerTitle: string;
  sidebarAriaLabel: string;
  primaryNavLabel: string;
  secondaryNavLabel: string;
  userMenu: ReactNode;
  sidebarHeader: ReactNode;
  /** Pengelola: Server Action logout per peran. Dashboard Usaha: logout akun Wisatawan. */
  logoutAction?: () => Promise<void>;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const closeDrawer = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Pindah halaman menutup drawer tanpa effect tambahan.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const drawerOpen = open && openOnPath === pathname;

  const toggleMenu = () => {
    if (drawerOpen) {
      closeDrawer();
      setOpenOnPath(null);
    } else {
      setOpen(true);
      setOpenOnPath(pathname);
    }
  };

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e: MediaQueryListEvent) => e.matches && closeDrawer();

    document.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onChange);
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-surface">
      <a
        href={`#${contentId}`}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Lewati ke konten
      </a>

      <WorkspaceTopbar
        homeHref={homeHref}
        sidebarId={sidebarId}
        menuButtonRef={menuButtonRef}
        menuOpen={drawerOpen}
        onToggleMenu={toggleMenu}
        userMenu={userMenu}
      />

      <div className="flex min-h-[calc(100dvh-4rem)] flex-1">
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm transition-opacity lg:hidden ${
            drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <WorkspaceSidebar
          open={drawerOpen}
          onClose={closeDrawer}
          header={sidebarHeader}
          nav={nav}
          secondaryNav={secondaryNav}
          homeHref={homeHref}
          sidebarId={sidebarId}
          drawerTitle={drawerTitle}
          ariaLabel={sidebarAriaLabel}
          primaryNavLabel={primaryNavLabel}
          secondaryNavLabel={secondaryNavLabel}
          logoutAction={logoutAction}
        />

        <main id={contentId} tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>

      <WorkspaceFooter />
    </div>
  );
}
