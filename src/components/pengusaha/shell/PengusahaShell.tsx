import type { ReactNode } from "react";
import WorkspaceShell from "@/components/shell/WorkspaceShell";
import {
  PENGUSAHA_HOME,
  PENGUSAHA_NAV,
  PENGUSAHA_SECONDARY_NAV,
} from "@/lib/pengusaha-navigation";

/** Kerangka Dashboard Usaha — memakai WorkspaceShell bersama. */
export default function PengusahaShell({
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
      homeHref={PENGUSAHA_HOME}
      nav={PENGUSAHA_NAV}
      secondaryNav={PENGUSAHA_SECONDARY_NAV}
      sidebarId="usaha-sidebar"
      contentId="konten-usaha"
      drawerTitle="Menu usaha"
      sidebarAriaLabel="Navigasi dashboard usaha"
      primaryNavLabel="Menu utama dashboard usaha"
      secondaryNavLabel="Tautan akun usaha"
      userMenu={userMenu}
      sidebarHeader={sidebarHeader}
    >
      {children}
    </WorkspaceShell>
  );
}
