/**
 * Service layer situs publik — SATU-SATUNYA tempat yang tahu sumber data publik.
 *
 * Memakai data mock selama NEXT_PUBLIC_USE_MOCK !== "false" atau
 * NEXT_PUBLIC_API_URL belum diisi (sama dengan service admin). Untuk beralih ke
 * backend cukup sesuaikan PUBLIC_ENDPOINTS; halaman & komponen tidak berubah.
 */
import type { MockSimulation } from "@/services/admin";
import type {
  CrowdStatusItem,
  DestinationCardItem,
  DestinationReviewsData,
  ExploreFilterOptions,
  ExploreFilters,
  ExploreQuery,
  ExploreResult,
  GeneralRecommendationsData,
  HomeData,
  Itinerary,
  ItineraryBuilderData,
  ItineraryCreateInput,
  ItineraryDestinationOption,
  ItineraryListData,
  ItineraryListItem,
  ItinerarySaveInput,
  PersonalRecommendationsData,
  PublicDestination,
  PublicDestinationDetail,
} from "@/types/public";
import {
  EXPLORE_PRICE_SCALE,
  MIN_RATING_OPTIONS,
  buildExploreSearch,
  matchesExploreFilters,
} from "@/lib/public-explore";
import {
  toDestinationOption,
  buildItineraryDays,
  sortItineraries,
  withItinerarySummary,
} from "@/lib/public-itinerary";
import { MOCK_CROWD_SEED, MOCK_HERO, MOCK_HOME_CATEGORIES, MOCK_PROMO } from "@/mocks/public/home";
import { getMockDestinationDetail } from "@/mocks/public/destination-detail";
import { getMockItineraryStore, setMockItineraryStore } from "@/mocks/public/itineraries";
import { getMockRelatedDestinations, getMockSimilarDestinations } from "@/mocks/public/relations";
import {
  getMockGeneralRecommendations,
  getMockPersonalRecommendations,
  MOCK_PERSONALIZATION_PROFILE,
} from "@/mocks/public/recommendations";
import { getMockDestinationReviews, summarizeReviews } from "@/mocks/public/reviews";
import {
  MOCK_FEATURED_SLUGS,
  MOCK_FILTER_FACILITY_IDS,
  MOCK_PUBLIC_CATEGORIES,
  MOCK_PUBLIC_DISTRICTS,
  MOCK_PUBLIC_FACILITIES,
  getMockPublicDestinations,
} from "@/mocks/public/destinations";

export type { MockSimulation };

export const PUBLIC_ENDPOINTS = {
  home: "/public/home",
  destination: (slug: string) => `/public/destinations/${encodeURIComponent(slug)}`,
  destinationSlugs: "/public/destinations/slugs",
  destinationReviews: (slug: string) => `/public/destinations/${encodeURIComponent(slug)}/reviews`,
  destinationRelated: (slug: string) => `/public/destinations/${encodeURIComponent(slug)}/related`,
  destinationSimilar: (slug: string) => `/public/destinations/${encodeURIComponent(slug)}/similar`,
  /** Query mengikuti format URL halaman Jelajahi; sesuaikan bila backend berbeda */
  search: (query: ExploreQuery) => {
    const qs = buildExploreSearch(query, { page: query.page });
    return `/public/destinations${qs}${qs ? "&" : "?"}per_page=${query.pageSize}`;
  },
  exploreOptions: "/public/destinations/filters",
  itineraries: "/public/itineraries",
  itinerary: (id: string) => `/public/itineraries/${encodeURIComponent(id)}`,
  itinerarySlugs: "/public/itineraries/slugs",
  itineraryDestinations: "/public/itineraries/destinations",
  recommendations: "/public/recommendations",
  recommendationsPersonal: "/public/recommendations/personal",
} as const;

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** api.ts melempar error saat diimpor jika env belum ada, jadi diimpor secara lazy. */
async function apiFetch<T>(endpoint: string): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store" });
}

/** Mutasi (POST/PATCH/DELETE) dengan body JSON opsional. */
async function apiSend<T>(endpoint: string, method: "POST" | "PATCH" | "DELETE", body?: unknown): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, {
    method,
    cache: "no-store",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const findMockPublicDestination = (slug: string) =>
  getMockPublicDestinations().find((destination) => destination.slug === slug) ?? null;

/** Kartu hanya butuh sebagian field; facilityIds & keywords tidak dikirim ke klien. */
function toCard(d: PublicDestination): DestinationCardItem {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    category: d.category,
    district: d.district,
    rating: d.rating,
    reviewCount: d.reviewCount,
    price: d.price,
    crowdLevel: d.crowdLevel,
    imageUrl: d.imageUrl,
    imageAlt: d.imageAlt,
  };
}

/* ---------- Beranda ---------- */

/**
 * Data Beranda. Mode mock mendukung ?simulate=empty | error | slow.
 * Pada "empty", kategori tetap ada karena dipakai sebagai navigasi.
 */
export async function getHomeData(simulate?: MockSimulation): Promise<HomeData> {
  if (!USE_MOCK) return apiFetch<HomeData>(PUBLIC_ENDPOINTS.home);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat data beranda (simulasi).");

  const now = Date.now();
  const all = getMockPublicDestinations();
  const popular = MOCK_FEATURED_SLUGS.flatMap((slug) => all.filter((d) => d.slug === slug)).map(toCard);

  const crowd: CrowdStatusItem[] = MOCK_CROWD_SEED.flatMap((seed) => {
    const destination = all.find((d) => d.slug === seed.slug);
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
    categories: MOCK_HOME_CATEGORIES,
    popular: empty ? [] : popular,
    crowd: empty ? [] : crowd,
    generatedAt: new Date(now).toISOString(),
  };
}

/* ---------- Jelajahi ---------- */

/** Pilihan untuk panel filter Jelajahi. */
export async function getExploreFilterOptions(): Promise<ExploreFilterOptions> {
  if (!USE_MOCK) return apiFetch<ExploreFilterOptions>(PUBLIC_ENDPOINTS.exploreOptions);
  return {
    categories: MOCK_PUBLIC_CATEGORIES,
    districts: MOCK_PUBLIC_DISTRICTS,
    facilities: MOCK_PUBLIC_FACILITIES.filter((f) => MOCK_FILTER_FACILITY_IDS.includes(f.id)),
    price: EXPLORE_PRICE_SCALE,
    ratings: MIN_RATING_OPTIONS,
  };
}

/** Buang id kecamatan/fasilitas yang tidak dikenal agar ringkasan & hasil konsisten. */
function sanitizeFilters(query: ExploreQuery, options: ExploreFilterOptions): ExploreFilters {
  return {
    search: query.search,
    categoryIds: query.categoryIds,
    districtId: options.districts.some((d) => d.id === query.districtId) ? query.districtId : undefined,
    maxPrice: query.maxPrice,
    facilityIds: query.facilityIds.filter((id) => options.facilities.some((f) => f.id === id)),
    crowdLevels: query.crowdLevels,
    minRating: query.minRating,
  };
}

/**
 * Pencarian + filter + paginasi destinasi publik.
 * Mode mock mendukung ?simulate=empty | error | slow. Halaman di luar jangkauan
 * dibatasi ke halaman terakhir.
 */
export async function searchDestinations(query: ExploreQuery, simulate?: MockSimulation): Promise<ExploreResult> {
  if (!USE_MOCK) return apiFetch<ExploreResult>(PUBLIC_ENDPOINTS.search(query));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat hasil pencarian (simulasi).");

  const filters = sanitizeFilters(query, await getExploreFilterOptions());
  const matches = simulate === "empty" ? [] : getMockPublicDestinations().filter((d) => matchesExploreFilters(d, filters));

  const totalItems = matches.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
  const page = Math.min(Math.max(1, query.page), totalPages);
  const start = (page - 1) * query.pageSize;

  return {
    items: matches.slice(start, start + query.pageSize).map(toCard),
    page,
    pageSize: query.pageSize,
    totalItems,
    totalPages,
    filters,
  };
}

/* ---------- Detail ---------- */

/** Ringkasan destinasi publik berdasarkan slug (untuk halaman detail). */
export async function getPublicDestinationBySlug(slug: string): Promise<DestinationCardItem | null> {
  if (!USE_MOCK) return apiFetch<DestinationCardItem | null>(PUBLIC_ENDPOINTS.destination(slug));
  const destination = getMockPublicDestinations().find((d) => d.slug === slug);
  return destination ? toCard(destination) : null;
}

/** Slug destinasi yang diprerender saat build (Cache Components butuh minimal satu). */
export async function getPublicDestinationSlugs(): Promise<string[]> {
  if (!USE_MOCK) return apiFetch<string[]>(PUBLIC_ENDPOINTS.destinationSlugs);
  return getMockPublicDestinations().map((d) => d.slug);
}

/**
 * Detail lengkap destinasi (deskripsi, kunjungan, fasilitas, karakteristik,
 * keramaian, lokasi, galeri, ringkasan ulasan).
 * Mode mock mendukung ?simulate=empty | error | slow.
 */
export async function getPublicDestinationDetail(
  slug: string,
  simulate?: MockSimulation
): Promise<PublicDestinationDetail | null> {
  if (!USE_MOCK) return apiFetch<PublicDestinationDetail | null>(PUBLIC_ENDPOINTS.destination(slug));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat detail destinasi (simulasi).");

  const destination = findMockPublicDestination(slug);
  if (!destination) return null;

  const detail = getMockDestinationDetail(destination);
  if (simulate === "empty") {
    return { ...detail, crowd: undefined, reviewSummary: { average: 0, count: 0 } };
  }

  // Ringkasan selalu dihitung dari ulasan yang benar-benar ditampilkan
  return { ...detail, reviewSummary: summarizeReviews(getMockDestinationReviews(destination)) };
}

/** Semua ulasan destinasi + ringkasannya. */
export async function getPublicDestinationReviews(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationReviewsData> {
  if (!USE_MOCK) return apiFetch<DestinationReviewsData>(PUBLIC_ENDPOINTS.destinationReviews(slug));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat ulasan destinasi (simulasi).");
  if (simulate === "empty") return { summary: { average: 0, count: 0 }, items: [] };

  const destination = findMockPublicDestination(slug);
  if (!destination) return { summary: { average: 0, count: 0 }, items: [] };

  const items = getMockDestinationReviews(destination);
  return { summary: summarizeReviews(items), items };
}

/** Usaha lain di sekitar destinasi (kategori berbeda). */
export async function getPublicRelatedBusinesses(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  if (!USE_MOCK) return apiFetch<DestinationCardItem[]>(PUBLIC_ENDPOINTS.destinationRelated(slug));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat usaha terkait (simulasi).");
  if (simulate === "empty") return [];

  const destination = findMockPublicDestination(slug);
  if (!destination) return [];
  return getMockRelatedDestinations(destination, getMockPublicDestinations()).map(toCard);
}

/** Destinasi lain dengan kategori yang sama. */
export async function getPublicSimilarDestinations(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  if (!USE_MOCK) return apiFetch<DestinationCardItem[]>(PUBLIC_ENDPOINTS.destinationSimilar(slug));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat wisata serupa (simulasi).");
  if (simulate === "empty") return [];

  const destination = findMockPublicDestination(slug);
  if (!destination) return [];
  return getMockSimilarDestinations(destination, getMockPublicDestinations()).map(toCard);
}

/* ---------- Itinerary ---------- */

const findMockItinerary = (idOrSlug: string) =>
  getMockItineraryStore().find((itinerary) => itinerary.id === idOrSlug || itinerary.slug === idOrSlug) ?? null;

/** "08.00" / "08:00" → "08:00"; nilai tak dikenal memakai fallback. */
function toTimeValue(value: string, fallback: string) {
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return value;
  if (/^([01]\d|2[0-3])\.([0-5]\d)$/.test(value)) return value.replace(".", ":");
  return fallback;
}

/** Opsi picker dibangun dari detail destinasi yang sudah ada. */
function buildMockDestinationOptions(now: number): ItineraryDestinationOption[] {
  return getMockPublicDestinations().map((destination) => {
    const detail = getMockDestinationDetail(destination, now);
    const crowdUpdatedAt = detail.crowd?.updatedAt;
    return toDestinationOption(
      destination,
      {
        open: toTimeValue(detail.visit.open, "08:00"),
        close: toTimeValue(detail.visit.close, "23:59"),
      },
      detail.visit.price.min,
      detail.visit.priceUnit,
      crowdUpdatedAt
    ) as ItineraryDestinationOption;
  });
}

const slugifyTitle = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "itinerary";

function nextItineraryId(items: Itinerary[]) {
  const highest = items.reduce((max, item) => {
    const match = /^itn-(\d+)$/.exec(item.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `itn-${highest + 1}`;
}

function uniqueItinerarySlug(title: string, items: Itinerary[]) {
  const base = slugifyTitle(title);
  const used = new Set(items.map((item) => item.slug));
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix++;
  return `${base}-${suffix}`;
}

/** Daftar itinerary pengunjung. */
export async function getPublicItineraries(simulate?: MockSimulation): Promise<ItineraryListData> {
  if (!USE_MOCK) return apiFetch<ItineraryListData>(PUBLIC_ENDPOINTS.itineraries);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat itinerary (simulasi).");

  const items = simulate === "empty" ? [] : sortItineraries(getMockItineraryStore().map(withItinerarySummary));
  return { items, generatedAt: new Date().toISOString() };
}

/** Detail itinerary + pilihan destinasi untuk Builder. */
export async function getPublicItinerary(
  idOrSlug: string,
  simulate?: MockSimulation
): Promise<ItineraryBuilderData | null> {
  if (!USE_MOCK) return apiFetch<ItineraryBuilderData | null>(PUBLIC_ENDPOINTS.itinerary(idOrSlug));

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat itinerary (simulasi).");

  const found = findMockItinerary(idOrSlug);
  if (!found) return null;

  const now = Date.now();
  // Peringatan keramaian memakai acuan waktu request agar "10 menit lalu" konsisten.
  const itinerary =
    simulate === "empty"
      ? { ...found, days: found.days.map((day) => ({ ...day, stops: [] })) }
      : {
          ...found,
          days: found.days.map((day) => ({
            ...day,
            stops: day.stops.map((stop) =>
              stop.crowdLevel === "RAMAI"
                ? { ...stop, crowdUpdatedAt: new Date(now - 10 * 60_000).toISOString() }
                : stop
            ),
          })),
        };

  return {
    itinerary: withItinerarySummary(itinerary),
    destinations: simulate === "empty" ? [] : buildMockDestinationOptions(now),
    generatedAt: new Date(now).toISOString(),
  };
}

/** Slug itinerary awal untuk generateStaticParams. */
export async function getPublicItinerarySlugs(): Promise<string[]> {
  if (!USE_MOCK) return apiFetch<string[]>(PUBLIC_ENDPOINTS.itinerarySlugs);
  return getMockItineraryStore().map((itinerary) => itinerary.slug);
}

export async function createPublicItinerary(input: ItineraryCreateInput): Promise<ItineraryListItem> {
  if (!USE_MOCK) return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itineraries, "POST", input);

  await wait(300);
  const store = getMockItineraryStore();
  const itinerary: Itinerary = {
    id: nextItineraryId(store),
    slug: uniqueItinerarySlug(input.title, store),
    title: input.title,
    startDate: input.startDate,
    endDate: input.endDate,
    participants: input.participants,
    budget: input.budget,
    days: buildItineraryDays(input.startDate, input.endDate),
    updatedAt: new Date().toISOString(),
  };
  setMockItineraryStore([...store, itinerary]);
  return withItinerarySummary(itinerary);
}

export async function updatePublicItinerary(
  idOrSlug: string,
  input: ItinerarySaveInput
): Promise<ItineraryListItem> {
  if (!USE_MOCK) return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itinerary(idOrSlug), "PATCH", input);

  await wait(300);
  const store = getMockItineraryStore();
  const existing = findMockItinerary(idOrSlug);
  if (!existing) throw new Error("NOT_FOUND: Itinerary tidak ditemukan.");

  const updated: Itinerary = {
    ...existing,
    ...input,
    days: buildItineraryDays(input.startDate, input.endDate, input.days),
    updatedAt: new Date().toISOString(),
  };
  setMockItineraryStore(store.map((item) => (item.id === existing.id ? updated : item)));
  return withItinerarySummary(updated);
}

export async function renamePublicItinerary(idOrSlug: string, title: string): Promise<ItineraryListItem> {
  if (!USE_MOCK) return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itinerary(idOrSlug), "PATCH", { title });

  await wait(300);
  const store = getMockItineraryStore();
  const existing = findMockItinerary(idOrSlug);
  if (!existing) throw new Error("NOT_FOUND: Itinerary tidak ditemukan.");

  const updated: Itinerary = { ...existing, title, updatedAt: new Date().toISOString() };
  setMockItineraryStore(store.map((item) => (item.id === existing.id ? updated : item)));
  return withItinerarySummary(updated);
}

export async function deletePublicItinerary(idOrSlug: string): Promise<void> {
  if (!USE_MOCK) {
    await apiSend<void>(PUBLIC_ENDPOINTS.itinerary(idOrSlug), "DELETE");
    return;
  }

  await wait(300);
  const store = getMockItineraryStore();
  const existing = findMockItinerary(idOrSlug);
  if (!existing) throw new Error("NOT_FOUND: Itinerary tidak ditemukan.");
  setMockItineraryStore(store.filter((item) => item.id !== existing.id));
}

/* ---------- Rekomendasi ---------- */

/** 12 pilihan umum untuk tamu + jumlah katalog untuk CTA Jelajahi. */
export async function getGeneralRecommendations(
  simulate?: MockSimulation
): Promise<GeneralRecommendationsData> {
  if (!USE_MOCK) return apiFetch<GeneralRecommendationsData>(PUBLIC_ENDPOINTS.recommendations);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat rekomendasi (simulasi).");

  return {
    items: simulate === "empty" ? [] : getMockGeneralRecommendations(),
    catalogSize: getMockPublicDestinations().length,
    generatedAt: new Date().toISOString(),
  };
}

/** 10 rekomendasi personal + profil favorit/rating pengunjung contoh. */
export async function getPersonalRecommendations(
  simulate?: MockSimulation
): Promise<PersonalRecommendationsData> {
  if (!USE_MOCK) return apiFetch<PersonalRecommendationsData>(PUBLIC_ENDPOINTS.recommendationsPersonal);

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat rekomendasi personal (simulasi).");

  const data = getMockPersonalRecommendations();
  return {
    profile:
      simulate === "empty"
        ? { ...MOCK_PERSONALIZATION_PROFILE, favoriteSlugs: [], ratings: [] }
        : data.profile,
    items: simulate === "empty" ? [] : data.items,
    categories: simulate === "empty" ? [] : data.categories,
    generatedAt: new Date().toISOString(),
  };
}
