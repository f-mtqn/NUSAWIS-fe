import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import ExploreErrorState from "@/components/public/explore/ExploreErrorState";
import ExploreHeader from "@/components/public/explore/ExploreHeader";
import ExploreResultsView from "@/components/public/explore/ExploreResultsView";
import { ResultsSkeleton } from "@/components/public/explore/ExploreStates";
import ExploreView from "@/components/public/explore/ExploreView";
import { Skeleton } from "@/components/ui/States";
import { buildExploreSearch, parseExploreParams } from "@/lib/public-explore";
import { getExploreFilterOptions, searchDestinations, type MockSimulation } from "@/services/public";
import type { ExploreFilterOptions, ExploreQuery, ExploreResult } from "@/types/public";

export const metadata: Metadata = {
  title: "Jelajahi | Nusawis",
  description: "Temukan destinasi wisata, kuliner, akomodasi, dan layanan wisata di Kabupaten ABC.",
};

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

/**
 * Jelajahi: pencarian + filter + paginasi. URL adalah sumber kebenaran.
 * Kerangka (judul, kotak cari, filter) dan hasil di-stream terpisah: saat filter
 * berubah hanya area hasil yang menampilkan skeleton.
 */
export default function ExplorePage({ searchParams }: PageProps<"/jelajahi">) {
  return (
    <Suspense fallback={<ExplorePageSkeleton />}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ExploreContent({ searchParams }: { searchParams: PageProps<"/jelajahi">["searchParams"] }) {
  const { query, simulate: rawSimulate } = parseExploreParams(await searchParams);
  const simulate = SIMULATIONS.find((s) => s === rawSimulate);
  const options = await getExploreFilterOptions();

  return (
    <ExploreView options={options} filters={query} simulate={simulate}>
      {/* key: Suspense menampilkan skeleton lagi setiap kali query berubah */}
      <Suspense
        key={buildExploreSearch(query, { page: query.page, simulate }) || "bawaan"}
        fallback={<ResultsSkeleton />}
      >
        <ExploreResults query={query} options={options} simulate={simulate} />
      </Suspense>
    </ExploreView>
  );
}

async function ExploreResults({
  query,
  options,
  simulate,
}: {
  query: ExploreQuery;
  options: ExploreFilterOptions;
  simulate?: MockSimulation;
}) {
  let result: ExploreResult;
  try {
    result = await searchDestinations(query, simulate);
  } catch (error) {
    // Di production pesan error server disamarkan, jadi hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <ExploreErrorState message={message} />;
  }
  return <ExploreResultsView result={result} options={options} simulate={simulate} />;
}

function ExplorePageSkeleton() {
  return (
    <Container className="pb-14 pt-6 sm:pt-10 lg:pb-20">
      <ExploreHeader />
      <Skeleton className="mt-6 h-14 rounded-full sm:mt-8" />
      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-10">
        <Skeleton className="hidden h-[40rem] rounded-2xl lg:block" />
        <ResultsSkeleton />
      </div>
    </Container>
  );
}
