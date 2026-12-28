import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import StatisticsView from "@/components/admin/statistics/StatisticsView";
import { StatisticsErrorState, StatisticsSkeleton } from "@/components/admin/statistics/StatisticsStates";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { parseStatisticsParams } from "@/lib/admin-statistics";
import { getDestinationRanking, getStatistics, type MockSimulation } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { DestinationRankingResult, StatisticsOverview } from "@/types/admin";

export const metadata: Metadata = { title: "Statistik & KPI" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

type Params = PageProps<"/admin/statistik">["searchParams"];

/**
 * Statistik & KPI: kunjungan, kategori, pencarian, rating, dan peringkat destinasi
 * untuk seluruh Kabupaten ABC. Header statis langsung tampil; data bergantung
 * query string (?dari&sampai&halaman&simulate) sehingga di-stream di dalam Suspense.
 */
export default function AdminStatisticsPage({ searchParams }: PageProps<"/admin/statistik">) {
  return (
    <>
      <div className="print:hidden">
        <AdminPageHeader
          title="Statistik & KPI"
          description={
            <>
              <p>Analisis kunjungan, kategori, pencarian, dan rating destinasi untuk seluruh Kabupaten ABC.</p>
              <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
            </>
          }
        />
      </div>

      <Suspense fallback={<StatisticsSkeleton />}>
        <StatisticsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StatisticsContent({ searchParams }: { searchParams: Params }) {
  await requireWorkspaceSession("admin");
  const state = parseStatisticsParams(await searchParams);
  const simulate = SIMULATIONS.find((s) => s === state.simulate);

  let data: [StatisticsOverview, DestinationRankingResult];
  try {
    // Satu periode untuk semua blok → KPI, grafik, dan peringkat selalu konsisten
    data = await Promise.all([
      getStatistics(state.period, simulate),
      getDestinationRanking({ ...state.period, page: state.page }, simulate),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <StatisticsErrorState message={message} resetHref={ADMIN_ROUTES.statistics} />;
  }

  const [overview, ranking] = data;

  return (
    <StatisticsView
      overview={overview}
      ranking={ranking}
      state={state}
      routes={{
        destinations: ADMIN_ROUTES.destinations,
        summary: ADMIN_ROUTES.summary,
        export: `${ADMIN_ROUTES.statistics}/ekspor`,
      }}
    />
  );
}
