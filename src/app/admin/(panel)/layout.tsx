import { unstable_rethrow } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import AdminShell from "@/components/admin/shell/AdminShell";
import {
  AdminSidebarProfileFallback,
  AdminSidebarProfileSlot,
  AdminUserMenuFallback,
  AdminUserMenuSlot,
} from "@/components/admin/shell/AdminProfileSlots";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-dvh bg-surface" />}>
      <AdminPanel>{children}</AdminPanel>
    </Suspense>
  );
}

async function AdminPanel({ children }: { children: ReactNode }) {
  try {
    await requireWorkspaceSession("admin");
  } catch (error) {
    unstable_rethrow(error);
  }

  return (
    <AdminShell
      userMenu={
        <Suspense fallback={<AdminUserMenuFallback />}>
          <AdminUserMenuSlot />
        </Suspense>
      }
      sidebarHeader={
        <Suspense fallback={<AdminSidebarProfileFallback />}>
          <AdminSidebarProfileSlot />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
  );
}
