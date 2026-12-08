import type { Metadata } from "next";
import { Suspense } from "react";
import HomeErrorState from "@/components/public/home/HomeErrorState";
import HomeSkeleton from "@/components/public/home/HomeSkeleton";
import HomeView from "@/components/public/home/HomeView";
import { getHomeData, type MockSimulation } from "@/services/public";
import type { HomeData } from "@/types/public";

export const metadata: Metadata = {
  title: "Beranda | Nusawis",
  description:
    "Jelajahi wisata, kuliner, dan akomodasi lokal Kabupaten ABC. Lihat informasi tempat serta tingkat keramaian sebelum berangkat.",
};

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

/** Beranda publik. Data bergantung pada request (?simulate=), jadi di-stream di dalam Suspense. */
export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  const simulate = SIMULATIONS.find((s) => s === params.simulate);

  let data: HomeData;
  try {
    data = await getHomeData(simulate);
  } catch (error) {
    // Di production pesan error server disamarkan, jadi hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <HomeErrorState message={message} />;
  }

  return <HomeView data={data} />;
}
