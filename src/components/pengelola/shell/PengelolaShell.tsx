import type { ReactNode } from "react";
import WorkspaceShell from "@/components/shell/WorkspaceShell";
import { PENGELOLA_HOME, PENGELOLA_NAV, PENGELOLA_SECONDARY_NAV } from "@/lib/pengelola-navigation";
import { logoutPengelolaAction } from "@/services/auth/workspace-actions";

/** Kerangka area Pengelola Wisata — memakai WorkspaceShell bersama. */
export default function PengelolaShell({
  userMenu,
  sidebarHeader,
  children,
}: {
  userMenu: ReactNode;
  sidebarHeader: ReactNode;
  children: ReactNode;
}) {
  return (
    <WorkspaceShell
      homeHref={PENGELOLA_HOME}
      nav={PENGELOLA_NAV}
      secondaryNav={PENGELOLA_SECONDARY_NAV}
      sidebarId="pengelola-sidebar"
      contentId="konten-pengelola"
      drawerTitle="Menu pengelola"
      sidebarAriaLabel="Navigasi pengelola wisata"
      primaryNavLabel="Menu utama pengelola"
      secondaryNavLabel="Tautan akun pengelola"
      userMenu={userMenu}
      sidebarHeader={sidebarHeader}
      logoutAction={logoutPengelolaAction}
    >
      {children}
    </WorkspaceShell>
  );
}
