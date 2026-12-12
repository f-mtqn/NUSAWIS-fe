import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import DestinationDetailError from "@/components/public/destination/DestinationDetailError";
import DestinationDetailSkeleton from "@/components/public/destination/DestinationDetailSkeleton";
import DestinationDetailView from "@/components/public/destination/DestinationDetailView";
import {
  DEMO_SESSION_PARAM,
  MOCK_PUBLIC_VIEWER,
  parseDestinationSimulation,
  toDestinationMockSimulation,
  type DestinationMockSimulation,
} from "@/lib/public-destination";
import {
  getPublicDestinationBySlug,
  getPublicDestinationDetail,
  getPublicDestinationReviews,
  getPublicDestinationSlugs,
  getPublicRelatedBusinesses,
  getPublicSimilarDestinations,
} from "@/services/public";
import type { PublicViewer } from "@/types/public";

/** Destinasi yang sudah diketahui diprerender; slug lain dirender saat diminta. */
export async function generateStaticParams() {
  return (await getPublicDestinationSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/destinasi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  // Kartu cukup untuk metadata; tidak memicu simulasi/delay detail.
  const destination = await getPublicDestinationBySlug(slug);

  if (!destination) return { title: "Destinasi tidak ditemukan | Nusawis" };

  return {
    title: `${destination.name} · ${destination.category.name} | Nusawis`,
    description: `Informasi ${destination.category.name.toLowerCase()} ${destination.name} di Kecamatan ${destination.district.name}, Kabupaten ABC.`,
  };
}

/**
 * Detail destinasi publik. Kerangka halaman langsung tampil; data di-stream di
 * dalam Suspense sehingga ?simulate=loading menampilkan skeleton.
 */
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
  const viewer: PublicViewer | null = query[DEMO_SESSION_PARAM] === "1" ? MOCK_PUBLIC_VIEWER : null;

  let data: Awaited<ReturnType<typeof loadDestinationDetail>>;

  try {
    data = await loadDestinationDetail(slug, mockSimulation);
  } catch (error) {
    if (mockSimulation !== "error") throw error;
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DestinationDetailError message={message} />;
  }

  const [destination, reviews, related, similar] = data;
  if (!destination) notFound();

  return (
    <DestinationDetailView
      destination={destination}
      reviews={reviews}
      related={related}
      similar={similar}
      viewer={viewer}
      generatedAt={new Date().toISOString()}
    />
  );
}

/** Semua data halaman diambil paralel agar delay simulasi tidak bertumpuk. */
function loadDestinationDetail(slug: string, simulate: DestinationMockSimulation | undefined) {
  return Promise.all([
    getPublicDestinationDetail(slug, simulate),
    getPublicDestinationReviews(slug, simulate),
    getPublicRelatedBusinesses(slug, simulate),
    getPublicSimilarDestinations(slug, simulate),
  ]);
}
