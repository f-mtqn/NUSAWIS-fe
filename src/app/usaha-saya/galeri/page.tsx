import type { Metadata } from "next";
import { Suspense } from "react";
import GaleriView from "@/components/pengusaha/galeri/GaleriView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { GaleriSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import { getBusinessAccess, getBusinessPhotos } from "@/services/pengusaha";

export const metadata: Metadata = { title: "Galeri Foto" };

/** Galeri Foto: unggah dan hapus foto usaha. */
export default function PengusahaGalleryPage() {
  return (
    <Suspense fallback={<GaleriSkeleton />}>
      <GalleryContent />
    </Suspense>
  );
}

/** Kegagalan memuat ditangani error.tsx (shell tetap tampil). */
async function GalleryContent() {
  const access = await getBusinessAccess();
  const header = <PengusahaPageHeader title="Galeri Foto" description="Unggah dan kelola foto usaha Anda." />;
  if (!access.ok) {
    return (
      <>
        {header}
        <BusinessUnavailableState submission={access.submission} />
      </>
    );
  }

  const { business } = access.context;
  const photos = await getBusinessPhotos();

  return (
    <>
      {header}
      <OwnershipBanner businessName={business.name} status={business.status} />
      <div className="mt-5 sm:mt-6">
        <GaleriView businessName={business.name} initial={photos} />
      </div>
    </>
  );
}
