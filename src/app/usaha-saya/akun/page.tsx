import type { Metadata } from "next";
import { Suspense } from "react";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import AccountSettings from "@/components/shell/AccountSettings";
import { Skeleton } from "@/components/ui/States";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { requireBusinessUser } from "@/services/pengusaha";

export const metadata: Metadata = { title: "Profil akun" };

/** Profil akun Pemilik Usaha: nama & kata sandi (GET/PATCH /users/me). */
export default function PengusahaAccountPage() {
  return (
    <>
      <PengusahaPageHeader title="Profil akun" description="Kelola nama dan kata sandi akun Anda." />
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <AccountContent />
      </Suspense>
    </>
  );
}

async function AccountContent() {
  const user = await requireBusinessUser();
  return <AccountSettings user={{ name: user.name, email: user.email }} roleLabel="Wisatawan (Pemilik Usaha)" loginHref={PENGUSAHA_ROUTES.logout} />;
}
