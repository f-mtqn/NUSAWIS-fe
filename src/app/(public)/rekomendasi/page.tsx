import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import RecommendationGeneralView from "@/components/public/recommendations/RecommendationGeneralView";
import {
  RecommendationError,
  RecommendationGeneralSkeleton,
} from "@/components/public/recommendations/RecommendationStates";
import { parsePublicSimulation, toPublicMockSimulation } from "@/lib/public-simulation";
import { getGeneralRecommendations } from "@/services/public";

export const metadata: Metadata = {
  title: "Rekomendasi | Nusawis",
  description: "Pilihan umum wisata dan layanan di Kabupaten ABC.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Rekomendasi umum untuk tamu; ?masuk=1 membuka tampilan personal. */
export default function RecommendationsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<RecommendationGeneralSkeleton />}>
          <RecommendationsContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function RecommendationsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  if (query.masuk === "1") redirect("/rekomendasi/personal");

  const simulation = parsePublicSimulation(query.simulate);
  const mockSimulation = toPublicMockSimulation(simulation);

  let data;
  try {
    data = await getGeneralRecommendations(mockSimulation);
  } catch (error) {
    if (mockSimulation !== "error") throw error;
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <RecommendationError title="Rekomendasi gagal dimuat" message={message} />;
  }

  return <RecommendationGeneralView items={data.items} catalogSize={data.catalogSize} />;
}
