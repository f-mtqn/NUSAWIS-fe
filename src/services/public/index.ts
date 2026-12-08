/**
 * Service layer situs publik — SATU-SATUNYA tempat yang tahu sumber data publik.
 *
 * Memakai data mock selama NEXT_PUBLIC_USE_MOCK !== "false" atau
 * NEXT_PUBLIC_API_URL belum diisi (sama dengan service admin). Untuk beralih ke
 * backend cukup sesuaikan PUBLIC_ENDPOINTS; halaman & komponen tidak berubah.
 */
import type { MockSimulation } from "@/services/admin";
import type { CrowdStatusItem, DestinationCardItem, HomeData } from "@/types/public";
import {
  MOCK_CROWD_SEED,
  MOCK_HERO,
  MOCK_PROMO,
  MOCK_PUBLIC_CATEGORIES,
  buildMockPopular,
} from "@/mocks/public/home";

export type { MockSimulation };

export const PUBLIC_ENDPOINTS = {
  home: "/public/home",
  destination: (slug: string) => `/public/destinations/${encodeURIComponent(slug)}`,
  destinationSlugs: "/public/destinations/slugs",
} as const;

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store" });
}

/**
 * Data Beranda. Mode mock mendukung ?simulate=empty | error | slow.
 * Pada "empty", kategori tetap ada karena dipakai sebagai navigasi.
 */
export async function getHomeData(simulate?: MockSimulation): Promise<HomeData> {
  if (!USE_MOCK) return apiFetch<HomeData>(PUBLIC_ENDPOINTS.home);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat data beranda (simulasi).");

  const now = Date.now();
  const popular = buildMockPopular();

  const crowd: CrowdStatusItem[] = MOCK_CROWD_SEED.flatMap((seed) => {
    const destination = popular.find((d) => d.slug === seed.slug);
    if (!destination) return [];
    return [
      {
        destinationId: destination.id,
        slug: destination.slug,
        name: destination.name,
        visitorCount: seed.visitorCount,
        crowdLevel: seed.crowdLevel,
        updatedAt: new Date(now - seed.minutesAgo * 60_000).toISOString(),
      },
    ];
  });

  const empty = simulate === "empty";

  return {
    hero: MOCK_HERO,
    promo: MOCK_PROMO,
    categories: MOCK_PUBLIC_CATEGORIES,
    popular: empty ? [] : popular,
    crowd: empty ? [] : crowd,
    generatedAt: new Date(now).toISOString(),
  };
}

/** Ringkasan destinasi publik berdasarkan slug (untuk halaman detail). */
export async function getPublicDestinationBySlug(slug: string): Promise<DestinationCardItem | null> {
  if (!USE_MOCK) return apiFetch<DestinationCardItem | null>(PUBLIC_ENDPOINTS.destination(slug));
  return buildMockPopular().find((d) => d.slug === slug) ?? null;
}

/** Slug destinasi yang diprerender saat build (Cache Components butuh minimal satu). */
export async function getPublicDestinationSlugs(): Promise<string[]> {
  if (!USE_MOCK) return apiFetch<string[]>(PUBLIC_ENDPOINTS.destinationSlugs);
  return buildMockPopular().map((d) => d.slug);
}
