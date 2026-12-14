import type { Metadata } from "next";
import { Suspense } from "react";
import RingkasanView from "@/components/pengusaha/ringkasan/RingkasanView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { RingkasanSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import DataErrorState from "@/components/ui/DataErrorState";
import {
  parsePengusahaSimulation,
  toMockSimulation,
} from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { getBusinessContext, getBusinessSummary } from "@/services/pengusaha";
import type { BusinessDashboardSummary } from "@/types/pengusaha";

export const metadata: Metadata = { title: "Ringkasan Usaha" };

/** Ringkasan Usaha: kartu usaha aktif, 3 metrik, dan pintasan pengelolaan. */
export default function PengusahaSummaryPage({ searchParams }: PageProps<"/usaha-saya">) {
  return (
    <Suspense fallback={<RingkasanSkeleton />}>
      <SummaryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SummaryContent({
  searchParams,
}: {
  searchParams: PageProps<"/usaha-saya">["searchParams"];
}) {
  const params = await searchParams;
  const simulate = toMockSimulation(parsePengusahaSimulation(params.simulate));
  const context = await getBusinessContext();

  if (!context) {
    return (
      <>
        <PengusahaPageHeader
          title="Ringkasan Usaha"
          description="Kelola informasi usaha yang sudah disetujui dari satu tempat."
        />
        <BusinessUnavailableState />
      </>
    );
  }

  const header = (
    <PengusahaPageHeader
      title="Ringkasan Usaha"
      description="Kelola informasi usaha yang sudah disetujui dari satu tempat."
    />
  );
  const banner = <OwnershipBanner businessName={context.business.name} status={context.business.status} />;

  let summary: BusinessDashboardSummary | null = null;
  let errorMessage: string | undefined;
  try {
    summary = await getBusinessSummary(simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!summary) {
    return (
      <>
        {header}
        {banner}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={PENGUSAHA_ROUTES.summary}
            resetLabel="Kembali ke Ringkasan Usaha"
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
        <RingkasanView context={context} summary={summary} />
      </div>
    </>
  );
}
