import type { Metadata } from "next";
import { Suspense } from "react";
import PengelolaShell from "@/components/pengelola/shell/PengelolaShell";
import {
  PengelolaSidebarProfileFallback,
  PengelolaSidebarProfileSlot,
  PengelolaUserMenuFallback,
  PengelolaUserMenuSlot,
} from "@/components/pengelola/shell/PengelolaProfileSlots";

export const metadata: Metadata = {
  title: { template: "%s | Pengelola Wisata NUSAWIS", default: "Pengelola Wisata | NUSAWIS" },
  robots: { index: false, follow: false },
};

export default function PengelolaLayout({ children }: LayoutProps<"/pengelola">) {
  return (
    <PengelolaShell
      userMenu={
        <Suspense fallback={<PengelolaUserMenuFallback />}>
          <PengelolaUserMenuSlot />
        </Suspense>
      }
      sidebarHeader={
        <Suspense fallback={<PengelolaSidebarProfileFallback />}>
          <PengelolaSidebarProfileSlot />
        </Suspense>
      }
    >
      {children}
    </PengelolaShell>
  );
}
