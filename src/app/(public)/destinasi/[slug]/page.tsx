import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import DestinationDetailError from "@/components/public/destination/DestinationDetailError";
import DestinationDetailSkeleton from "@/components/public/destination/DestinationDetailSkeleton";
import DestinationDetailView from "@/components/public/destination/DestinationDetailView";
import {
  parseDestinationSimulation,
  toDestinationMockSimulation,
  type DestinationMockSimulation,
} from "@/lib/public-destination";
import {
  getPublicDestinationBySlug,
  getPublicDestinationDetail,
  getPublicDestinationReviews,
  getPublicRelatedBusinesses,
  getPublicSimilarDestinations,
} from "@/services/public";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/destinasi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getPublicDestinationBySlug(slug);

  if (!destination) return { title: "Destinasi tidak ditemukan | Nusawis" };

  return {
    title: `${destination.name} · ${destination.category.name} | Nusawis`,
    description: `Informasi ${destination.category.name.toLowerCase()} ${destination.name} di Kecamatan ${destination.district.name}, Kabupaten ABC.`,
  };
}

export default function DestinationPage({ params, searchParams }: PageProps<"/destinasi/[slug]">) {
  return (
    <div className="overflow-x-clip">
      <Container className="pb-16 pt-6 sm:pt-8 lg:pb-20">
        <Suspense fallback={<DestinationDetailSkeleton />}>
          <DestinationContent params={params} searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}

async function DestinationContent({
  params,
  searchParams,
}: {
  params: PageProps<"/destinasi/[slug]">["params"];
  searchParams: PageProps<"/destinasi/[slug]">["searchParams"];
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);

  const simulation = parseDestinationSimulation(query.simulate);
  const mockSimulation = toDestinationMockSimulation(simulation);
  await io();

  let data: Awaited<ReturnType<typeof loadDestinationDetail>>;

  try {
    data = await loadDestinationDetail(slug, mockSimulation);
  } catch (error) {
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DestinationDetailError message={message} />;
  }

  const [destination, loadedReviews, related, similar] = data;
  if (!destination) notFound();
  const reviews = loadedReviews ?? { summary: destination.reviewSummary, items: [] };

  return (
    <DestinationDetailView
      destination={destination}
      reviews={reviews}
      related={related}
      similar={similar}
      viewer={null}
      generatedAt={new Date().toISOString()}
    />
  );
}

function loadDestinationDetail(slug: string, simulate: DestinationMockSimulation | undefined) {
  return Promise.all([
    getPublicDestinationDetail(slug, simulate),
    getPublicDestinationReviews(slug, simulate).catch(() => null),
    getPublicRelatedBusinesses(slug, simulate),
    getPublicSimilarDestinations(slug, simulate),
  ]);
}
