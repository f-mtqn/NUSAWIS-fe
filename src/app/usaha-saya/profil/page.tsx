import type { Metadata } from "next";
import { Suspense } from "react";
import ProfilView from "@/components/pengusaha/profil/ProfilView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { ProfilSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import { getBusinessAccess, getBusinessCategories, getBusinessPhotos } from "@/services/pengusaha";
import { saveBusinessProfileAction } from "./actions";

export const metadata: Metadata = { title: "Profil Usaha" };

/** Profil Usaha: form data usaha, destinasi terkait, dan foto utama. */
export default function PengusahaProfilePage() {
  return (
    <Suspense fallback={<ProfilSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

/** Kegagalan memuat ditangani error.tsx (shell tetap tampil). */
async function ProfileContent() {
  const access = await getBusinessAccess();
  const header = <PengusahaPageHeader title="Profil Usaha" description="Perbarui informasi usaha Anda agar mudah ditemukan pengunjung." />;
  if (!access.ok) {
    return (
      <>
        {header}
        <BusinessUnavailableState submission={access.submission} />
      </>
    );
  }

  const { business } = access.context;
  const [categories, photos] = await Promise.all([getBusinessCategories(), getBusinessPhotos()]);

  return (
    <>
      {header}
      <OwnershipBanner businessName={business.name} status={business.status} />
      <div className="mt-5 sm:mt-6">
        <ProfilView
          key={business.id}
          business={business}
          categories={categories}
          coverUrl={photos[0]?.url}
          save={saveBusinessProfileAction}
        />
      </div>
    </>
  );
}
