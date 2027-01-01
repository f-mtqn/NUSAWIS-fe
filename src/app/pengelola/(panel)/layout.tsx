import { unstable_rethrow } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import PengelolaShell from "@/components/pengelola/shell/PengelolaShell";
import {
  PengelolaSidebarProfileFallback,
  PengelolaSidebarProfileSlot,
  PengelolaUserMenuFallback,
  PengelolaUserMenuSlot,
} from "@/components/pengelola/shell/PengelolaProfileSlots";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

export default function PengelolaLayout({ children }: LayoutProps<"/pengelola">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-dvh bg-surface" />}>
      <PengelolaPanel>{children}</PengelolaPanel>
    </Suspense>
  );
}

async function PengelolaPanel({ children }: { children: ReactNode }) {
  try {
    await requireWorkspaceSession("pengelola");
  } catch (error) {
    unstable_rethrow(error);
  }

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
