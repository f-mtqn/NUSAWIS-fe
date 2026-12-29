import type { Metadata } from "next";
import { Suspense } from "react";
import RingkasanView from "@/components/pengusaha/ringkasan/RingkasanView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { RingkasanSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import { getBusinessAccess, getBusinessPhotos } from "@/services/pengusaha";

export const metadata: Metadata = { title: "Ringkasan Usaha" };

/** Ringkasan Usaha: kartu usaha aktif, 3 metrik, dan pintasan pengelolaan. */
export default function PengusahaSummaryPage() {
  return (
    <Suspense fallback={<RingkasanSkeleton />}>
      <SummaryContent />
    </Suspense>
  );
}

/** Kegagalan memuat ditangani error.tsx (shell tetap tampil). */
async function SummaryContent() {
  const access = await getBusinessAccess();
  const header = <PengusahaPageHeader title="Ringkasan Usaha" description="Kelola informasi usaha yang sudah disetujui dari satu tempat." />;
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
        <RingkasanView context={access.context} coverUrl={photos[0]?.url} />
      </div>
    </>
  );
}
