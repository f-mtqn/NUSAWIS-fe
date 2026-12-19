import { Suspense } from "react";
import AdminShell from "@/components/admin/shell/AdminShell";
import {
  AdminSidebarProfileFallback,
  AdminSidebarProfileSlot,
  AdminUserMenuFallback,
  AdminUserMenuSlot,
} from "@/components/admin/shell/AdminProfileSlots";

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
