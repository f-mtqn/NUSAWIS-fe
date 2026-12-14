import type { Metadata } from "next";
import { Suspense } from "react";
import GaleriView from "@/components/pengusaha/galeri/GaleriView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { GaleriSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import DataErrorState from "@/components/ui/DataErrorState";
import { parsePengusahaSimulation, toMockSimulation } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { getBusinessContext, getBusinessGallery } from "@/services/pengusaha";
import type { BusinessGalleryData } from "@/types/pengusaha";
import { saveBusinessGalleryAction } from "./actions";

export const metadata: Metadata = { title: "Galeri Foto" };

/** Galeri Foto: unggah, susun urutan, hapus, dan simpan urutan. */
export default function PengusahaGalleryPage({ searchParams }: PageProps<"/usaha-saya/galeri">) {
  return (
    <Suspense fallback={<GaleriSkeleton />}>
      <GalleryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function GalleryContent({
  searchParams,
}: {
  searchParams: PageProps<"/usaha-saya/galeri">["searchParams"];
}) {
  const params = await searchParams;
  const simulate = toMockSimulation(parsePengusahaSimulation(params.simulate));
  const context = await getBusinessContext();

  if (!context) {
    return (
      <>
        <PengusahaPageHeader
          title="Galeri Foto"
          description="Unggah dan susun foto usaha Anda."
        />
        <BusinessUnavailableState />
      </>
    );
  }

  const header = (
    <PengusahaPageHeader
      title="Galeri Foto"
      description={`Unggah dan susun foto ${context.business.name}.`}
    />
  );
  const banner = <OwnershipBanner businessName={context.business.name} status={context.business.status} />;

  let data: BusinessGalleryData | null = null;
  let errorMessage: string | undefined;
  try {
    data = await getBusinessGallery(simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!data) {
    return (
      <>
        {header}
        {banner}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={PENGUSAHA_ROUTES.gallery}
            resetLabel="Kembali ke Galeri Foto"
          />
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      {banner}
      <div className="mt-5 sm:mt-6">
        <GaleriView business={context.business} initial={data} save={saveBusinessGalleryAction} />
      </div>
    </>
  );
}
