import type { Metadata } from "next";
import { Suspense } from "react";
import AdminShell from "@/components/admin/shell/AdminShell";
import {
  AdminSidebarProfileFallback,
  AdminSidebarProfileSlot,
  AdminUserMenuFallback,
  AdminUserMenuSlot,
} from "@/components/admin/shell/AdminProfileSlots";

export const metadata: Metadata = {
  title: { template: "%s | Admin NUSAWIS", default: "Admin | NUSAWIS" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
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
