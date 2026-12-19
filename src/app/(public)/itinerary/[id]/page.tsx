import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import ItineraryBuilderView from "@/components/public/itinerary/ItineraryBuilderView";
import {
  ItineraryBuilderError,
  ItineraryBuilderSkeleton,
} from "@/components/public/itinerary/ItineraryBuilderStates";
import { parsePublicSimulation, toPublicMockSimulation } from "@/lib/public-simulation";
import { getPublicItinerary } from "@/services/public";

export const metadata: Metadata = {
  title: "Susun itinerary | Nusawis",
  description: "Susun jadwal dan estimasi budget perjalanan Anda.",
};

/*
 * Itinerary milik user -> tidak diprerender (tanpa generateStaticParams; dengan Cache
 * Components, array kosong membuat build gagal). Halaman ini boleh "blocking" karena id-nya
 * hanya diketahui saat diminta, dan Navbar membaca usePathname() di luar Suspense.
 */
export const instant = false;

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ItineraryBuilderPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<ItineraryBuilderSkeleton />}>
          <ItineraryBuilderContent params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function ItineraryBuilderContent({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const simulation = parsePublicSimulation(query.simulate);
  const mockSimulation = toPublicMockSimulation(simulation);

  let data;
  try {
    data = await getPublicItinerary(id, mockSimulation);
  } catch (error) {
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <ItineraryBuilderError message={message} />;
  }

  if (!data) notFound();

  return <ItineraryBuilderView data={data} />;
}
