import type { Metadata } from "next";
import { Suspense } from "react";
import DestinationContextCard from "@/components/pengelola/shared/DestinationContextCard";
import NoDestinationState from "@/components/pengelola/shared/NoDestinationState";
import DataErrorState from "@/components/ui/DataErrorState";
import { StatisticsSkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import StatisticsView from "@/components/pengelola/statistik/StatisticsView";
import {
  DESTINATION_PARAM,
  parseDestinationParam,
  pengelolaHref,
} from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { parseStatisticsParams } from "@/lib/pengelola-statistics";
import { getPengelolaContext, getPengelolaStatistics, type PengelolaContext } from "@/services/pengelola";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { PengelolaStatistics } from "@/types/pengelola";
import { wibDate } from "@/utils/format";

export const metadata: Metadata = { title: "Statistik" };

/** Statistik destinasi: periode laporan, KPI, dan kunjungan harian. */
export default function PengelolaStatisticsPage({ searchParams }: PageProps<"/pengelola/statistik">) {
  return (
    <Suspense fallback={<StatisticsSkeleton />}>
      <StatisticsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function StatisticsContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola/statistik">["searchParams"];
}) {
  await requireWorkspaceSession("pengelola");
  const params = await searchParams;
  const requestedId = parseDestinationParam(params[DESTINATION_PARAM]);
  const state = parseStatisticsParams(params, wibDate(new Date()));

  let context: PengelolaContext;
  try {
    context = await getPengelolaContext(requestedId);
  } catch (error) {
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.statistics} />;
  }

  if (!context.destination) {
    return (
      <>
        <PengelolaPageHeader title="Statistik" description="Statistik destinasi yang ditugaskan kepada Anda." />
        <NoDestinationState />
      </>
    );
  }

  const destination = context.destination;
  const header = (
    <PengelolaPageHeader
      title="Statistik"
      description={`Statistik khusus ${destination.name}, bukan seluruh Kabupaten ABC.`}
    />
  );
  const contextCard = <DestinationContextCard destinations={context.destinations} currentId={destination.id} />;

  let data: PengelolaStatistics | null = null;
  let errorMessage: string | undefined;
  try {
    data = await getPengelolaStatistics(destination.id, state.period);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!data) {
    return (
      <>
        {header}
        {contextCard}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={pengelolaHref(PENGELOLA_ROUTES.statistics, { destinationId: destination.id })}
            resetLabel="Kembali ke 7 hari terakhir"
          />
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      {contextCard}
      <div className="mt-5 sm:mt-6">
        <StatisticsView
          key={`${destination.id}-${data.period.from}-${data.period.to}`}
          data={data}
          destination={destination}
          invalidPeriod={state.periodInvalid}
        />
      </div>
    </>
  );
}
