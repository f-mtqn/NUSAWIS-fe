import type { Metadata } from "next";
import { Suspense } from "react";
import PengusahaShell from "@/components/pengusaha/shell/PengusahaShell";
import {
  PengusahaSidebarProfileFallback,
  PengusahaSidebarProfileSlot,
  PengusahaUserMenuFallback,
  PengusahaUserMenuSlot,
} from "@/components/pengusaha/shell/PengusahaProfileSlots";

export const metadata: Metadata = {
  title: { template: "%s | Dashboard Usaha NUSAWIS", default: "Dashboard Usaha | NUSAWIS" },
  robots: { index: false, follow: false },
};

export default function PengusahaLayout({ children }: LayoutProps<"/usaha-saya">) {
  return (
    <PengusahaShell
      userMenu={
        <Suspense fallback={<PengusahaUserMenuFallback />}>
          <PengusahaUserMenuSlot />
        </Suspense>
      }
      sidebarHeader={
        <Suspense fallback={<PengusahaSidebarProfileFallback />}>
          <PengusahaSidebarProfileSlot />
        </Suspense>
      }
    >
      {children}
    </PengusahaShell>
  );
}
