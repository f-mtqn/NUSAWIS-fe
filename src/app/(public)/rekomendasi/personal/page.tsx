import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import RecommendationPersonalView from "@/components/public/recommendations/RecommendationPersonalView";
import {
  RecommendationError,
  RecommendationPersonalSkeleton,
} from "@/components/public/recommendations/RecommendationStates";
import { parsePublicSimulation, toPublicMockSimulation } from "@/lib/public-simulation";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import { getPersonalRecommendations } from "@/services/public";

export const metadata: Metadata = {
  title: "Rekomendasi Personal | Nusawis",
  description: "Rekomendasi personal berdasarkan favorit dan rating Anda.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Rekomendasi personal untuk Wisatawan yang login; selain itu diarahkan ke rekomendasi umum. */
export default function PersonalRecommendationsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<RecommendationPersonalSkeleton />}>
          <PersonalRecommendationsContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function PersonalRecommendationsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  const simulation = parsePublicSimulation(query.simulate);
  const mockSimulation = toPublicMockSimulation(simulation);

  let data;
  try {
    data = await getPersonalRecommendations(mockSimulation);
  } catch (error) {
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <RecommendationError title="Rekomendasi personal gagal dimuat" message={message} />;
  }

  // Tamu, Pengelola, dan Admin tidak punya profil personal (SDD 9.1).
  if (!data) redirect(PUBLIC_ROUTES.recommendations);

  // key: status favorit di layar dimulai ulang bila favorit berubah dari halaman lain
  return <RecommendationPersonalView key={data.profile.favoriteSlugs.join()} data={data} />;
}
