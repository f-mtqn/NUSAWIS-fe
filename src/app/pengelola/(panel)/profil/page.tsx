import type { Metadata } from "next";
import { Suspense } from "react";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import AccountSettings from "@/components/shell/AccountSettings";
import { Skeleton } from "@/components/ui/States";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { changePengelolaPasswordAction } from "@/services/auth/workspace-actions";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

export const metadata: Metadata = { title: "Profil akun" };

export default function PengelolaProfilePage() {
  return (
    <>
      <PengelolaPageHeader title="Profil akun" description="Kelola nama dan kata sandi akun Anda." />
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <AccountContent />
      </Suspense>
    </>
  );
}

async function AccountContent() {
  const user = await requireWorkspaceSession("pengelola");
  return (
    <AccountSettings
      user={{ name: user.name, email: user.email }}
      roleLabel="Pengelola Wisata"
      loginHref={PENGELOLA_ROUTES.logout}
      changePasswordAction={changePengelolaPasswordAction}
    />
  );
}
