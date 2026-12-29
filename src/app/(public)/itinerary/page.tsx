import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import ItineraryListView from "@/components/public/itinerary/ItineraryListView";
import { ItineraryListError, ItineraryListSkeleton } from "@/components/public/itinerary/ItineraryListStates";
import { parsePublicSimulation, toPublicMockSimulation } from "@/lib/public-simulation";
import { PUBLIC_ROUTES, authHref } from "@/lib/public-routes";
import { ApiError } from "@/services/api";
import { getItineraryCategoryOptions, getPublicItineraries } from "@/services/public";

export const metadata: Metadata = {
  title: "Itinerary saya | Nusawis",
  description: "Kelola jadwal dan perkiraan biaya perjalanan Anda.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Daftar itinerary pengunjung. Data di-stream di dalam Suspense. */
export default function ItineraryPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<ItineraryListSkeleton />}>
          <ItineraryContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function ItineraryContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  const simulation = parsePublicSimulation(query.simulate);
  const mockSimulation = toPublicMockSimulation(simulation);

  let data;
  // Kategori hanya untuk pilihan itinerary otomatis: gagal dimuat tidak menggagalkan halaman.
  const categories = await getItineraryCategoryOptions().catch(() => []);
  try {
    data = await getPublicItineraries(mockSimulation);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(authHref(PUBLIC_ROUTES.login, "/itinerary"));
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <ItineraryListError message={message} />;
  }

  return <ItineraryListView initialItems={data.items} categories={categories} />;
}
