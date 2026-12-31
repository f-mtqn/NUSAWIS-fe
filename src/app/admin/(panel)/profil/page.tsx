import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import AccountSettings from "@/components/shell/AccountSettings";
import { Skeleton } from "@/components/ui/States";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { changeAdminPasswordAction } from "@/services/auth/workspace-actions";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

export const metadata: Metadata = { title: "Profil akun" };

export default function AdminProfilePage() {
  return (
    <>
      <AdminPageHeader title="Profil akun" description="Kelola nama dan kata sandi akun Anda." />
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <AccountContent />
      </Suspense>
    </>
  );
}

async function AccountContent() {
  const user = await requireWorkspaceSession("admin");
  return (
    <AccountSettings
      user={{ name: user.name, email: user.email }}
      roleLabel="Admin"
      loginHref={ADMIN_ROUTES.logout}
      changePasswordAction={changeAdminPasswordAction}
    />
  );
}
