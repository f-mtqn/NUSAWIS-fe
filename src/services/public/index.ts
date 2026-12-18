/**
 * Service layer situs publik — SATU-SATUNYA tempat yang tahu sumber data publik.
 *
 * Terintegrasi dengan NUSAWIS API (Fe-Be.pdf):
 * - Endpoint yang sudah tersedia di backend: GET /destinations, GET /destinations/{slug},
 *   POST /destinations/{id}/ratings, PUT/DELETE /me/favorites/{id}.
 * - Endpoint yang belum tersedia di backend (SDD 8.2 / bagian 8 PDF): ulasan publik,
 *   itinerary, rekomendasi -> tetap memakai data mock sampai backend siap.
 */
import type { MockSimulation } from "@/services/admin";
import { ApiError } from "@/services/api";
import type {
  CrowdLevel,
  CrowdStatusItem,
  DestinationCardItem,
  DestinationRatingInput,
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
  PublicCategoryId,
  PublicDestination,
  PublicDestinationDetail,
  PublicDistrict,
  PublicFacility,
} from "@/types/public";
import {
  EXPLORE_PRICE_SCALE,
  MIN_RATING_OPTIONS,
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
  destinations: "/api/v1/destinations",
  destination: (slug: string) => `/api/v1/destinations/${encodeURIComponent(slug)}`,
  rateDestination: (id: string) => `/api/v1/destinations/${encodeURIComponent(id)}/ratings`,
  favorite: (id: string) => `/api/v1/me/favorites/${encodeURIComponent(id)}`,
} as const;

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function apiFetch<T>(
  endpoint: string,
  query?: Record<string, string | number | boolean | Array<string | number> | undefined | null>
): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store", query });
}

async function apiSend<T>(
  endpoint: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown
): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, {
    method,
    cache: "no-store",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/* ---------- Mapping Backend <-> Frontend ---------- */

interface BackendDestinationItem {
  id: string;
  name: string;
  slug: string;
  address?: string | null;
  category: { id: number; name: string; slug: string };
  district: { id: number; name: string };
  price_min: number | null;
  price_max: number | null;
  avg_rating: number | null;
  rating_count: number | null;
  cover_photo_url: string | null;
  crowd?: {
    level: CrowdLevel | null;
    updated_at?: string | null;
    current_visitors?: number | null;
  } | null;
}

interface BackendDestinationDetail extends BackendDestinationItem {
  description?: string | null;
  lat?: number | null;
  lng?: number | null;
  contact?: string | null;
  open_hours?: Record<string, string> | null;
  facilities?: string[] | null;
  attributes?: Record<string, unknown> | null;
  capacity?: number | null;
  quality_score?: number | null;
  photos?: Array<{ url: string; caption?: string | null }> | null;
  updated_at?: string | null;
}

interface BackendDestinationListResponse {
  data: BackendDestinationItem[];
  meta: { page: number; per_page: number; total: number };
}

export interface BackendRatingResponse {
  rating: { score: number; comment: string; created_at: string };
  destination: {
    id: string;
    avg_rating: number;
    rating_count: number;
    quality_score: number;
  };
}

const CATEGORY_ID_BY_NUMBER: Record<number, PublicCategoryId> = {
  1: "objek-wisata",
  2: "kuliner",
  3: "akomodasi",
  4: "transportasi",
  5: "jasa-pemandu",
  6: "kegiatan-layanan",
};

const CATEGORY_NUMBER_BY_ID: Record<PublicCategoryId, number> = {
  "objek-wisata": 1,
  kuliner: 2,
  akomodasi: 3,
  transportasi: 4,
  "jasa-pemandu": 5,
  "kegiatan-layanan": 6,
};

function mapCategoryId(cat: { id: number; slug: string }): PublicCategoryId {
  if (CATEGORY_ID_BY_NUMBER[cat.id]) return CATEGORY_ID_BY_NUMBER[cat.id];
  if (cat.slug in CATEGORY_NUMBER_BY_ID) return cat.slug as PublicCategoryId;
  if (cat.slug.includes("kegiatan")) return "kegiatan-layanan";
  return "objek-wisata";
}

function mapBackendItemToCard(item: BackendDestinationItem): DestinationCardItem {
  const minPrice = item.price_min ?? 0;
  const maxPrice = item.price_max ?? minPrice;
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    category: {
      id: mapCategoryId(item.category),
      name: item.category.name,
    },
    district: {
      id: String(item.district.id),
      name: item.district.name,
    },
    rating: item.avg_rating ?? 0,
    reviewCount: item.rating_count ?? 0,
    price: { min: minPrice, max: maxPrice },
    crowdLevel: item.crowd?.level ?? "SEPI",
    imageUrl: item.cover_photo_url ?? undefined,
    imageAlt: item.name,
  };
}

function parseOpenHours(openHours?: Record<string, string> | null): {
  days: string;
  open: string;
  close: string;
} {
  if (!openHours || Object.keys(openHours).length === 0) {
    return { days: "Setiap hari", open: "08.00", close: "17.00" };
  }
  const entries = Object.entries(openHours);
  if (openHours.setiap_hari) {
    const [open = "08:00", close = "17:00"] = openHours.setiap_hari.split("-").map((s) => s.trim());
    return {
      days: "Setiap hari",
      open: open.replace(":", "."),
      close: close.replace(":", "."),
    };
  }
  if (openHours.check_in || openHours.check_out) {
    return {
      days: "Check-in / Check-out",
      open: (openHours.check_in ?? "14:00").replace(":", "."),
      close: (openHours.check_out ?? "12:00").replace(":", "."),
    };
  }
  const [firstKey, firstVal] = entries[0];
  const [open = "08:00", close = "17:00"] = String(firstVal).split("-").map((s) => s.trim());
  return {
    days: firstKey.replace(/_/g, " "),
    open: open.replace(":", "."),
    close: close.replace(":", "."),
  };
}

function mapBackendDetailToPublicDetail(d: BackendDestinationDetail): PublicDestinationDetail {
  const card = mapBackendItemToCard(d);
  const facilities = (d.facilities ?? []).map((name) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
  }));
  const photos = (d.photos ?? []).map((p) => ({
    url: p.url,
    alt: p.caption || d.name,
  }));
  if (photos.length === 0 && d.cover_photo_url) {
    photos.push({ url: d.cover_photo_url, alt: d.name });
  }
  const hours = parseOpenHours(d.open_hours);
  const attributes = Object.entries(d.attributes ?? {}).map(([key, value]) => ({
    label: key.replace(/_/g, " "),
    value: Array.isArray(value) ? value.join(", ") : String(value),
  }));

  return {
    ...card,
    facilityIds: facilities.map((f) => f.id),
    keywords: [],
    description: d.description ?? "",
    photos,
    visit: {
      days: hours.days,
      open: hours.open,
      close: hours.close,
      price: card.price,
      priceUnit: "per orang",
      priceBreakdown: [],
      contact: {
        phone: d.contact ?? "-",
        email: "",
      },
    },
    facilities,
    characteristics: {
      title: `Karakteristik ${card.category.name}`,
      items: attributes,
    },
    crowd: d.crowd?.level
      ? {
          visitorCount: d.crowd.current_visitors ?? 0,
          capacity: d.capacity ?? 0,
          level: d.crowd.level,
          updatedAt: d.crowd.updated_at ?? new Date().toISOString(),
        }
      : undefined,
    location: {
      address: d.address ?? "",
      shortAddress: d.address ?? "",
      lat: d.lat ?? 0,
      lng: d.lng ?? 0,
    },
    reviewSummary: {
      average: d.avg_rating ?? 0,
      count: d.rating_count ?? 0,
    },
  };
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

export async function getHomeData(simulate?: MockSimulation): Promise<HomeData> {
  if (!USE_MOCK) {
    try {
      const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
        per_page: 12,
        sort: "rating",
      });
      const popular = res.data.map(mapBackendItemToCard);
      const crowd: CrowdStatusItem[] = res.data
        .filter((d) => d.crowd?.level)
        .slice(0, 6)
        .map((d) => ({
          destinationId: d.id,
          slug: d.slug,
          name: d.name,
          visitorCount: d.crowd?.current_visitors ?? 0,
          crowdLevel: d.crowd!.level!,
          updatedAt: d.crowd?.updated_at ?? new Date().toISOString(),
        }));

      return {
        hero: MOCK_HERO,
        promo: MOCK_PROMO,
        categories: MOCK_HOME_CATEGORIES,
        popular,
        crowd,
        generatedAt: new Date().toISOString(),
      };
    } catch {
      // Fallback ke mock jika backend sedang offline saat render awal
    }
  }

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

export async function getExploreFilterOptions(): Promise<ExploreFilterOptions> {
  if (!USE_MOCK) {
    try {
      const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
        per_page: 50,
      });
      const districtMap = new Map<string, PublicDistrict>();
      for (const item of res.data) {
        const id = String(item.district.id);
        if (!districtMap.has(id)) {
          districtMap.set(id, { id, name: item.district.name });
        }
      }
      const districts = Array.from(districtMap.values()).sort((a, b) => a.name.localeCompare(b.name));
      return {
        categories: MOCK_PUBLIC_CATEGORIES,
        districts: districts.length > 0 ? districts : MOCK_PUBLIC_DISTRICTS,
        facilities: MOCK_PUBLIC_FACILITIES.filter((f) => MOCK_FILTER_FACILITY_IDS.includes(f.id)),
        price: EXPLORE_PRICE_SCALE,
        ratings: MIN_RATING_OPTIONS,
      };
    } catch {
      // Fallback ke opsi statis jika backend offline
    }
  }
  return {
    categories: MOCK_PUBLIC_CATEGORIES,
    districts: MOCK_PUBLIC_DISTRICTS,
    facilities: MOCK_PUBLIC_FACILITIES.filter((f) => MOCK_FILTER_FACILITY_IDS.includes(f.id)),
    price: EXPLORE_PRICE_SCALE,
    ratings: MIN_RATING_OPTIONS,
  };
}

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

export async function searchDestinations(query: ExploreQuery, simulate?: MockSimulation): Promise<ExploreResult> {
  if (!USE_MOCK) {
    const options = await getExploreFilterOptions();
    const filters = sanitizeFilters(query, options);
    const facilityNames = filters.facilityIds
      .map((id) => options.facilities.find((f) => f.id === id)?.name)
      .filter((name): name is string => Boolean(name));

    const firstCategoryNumber =
      filters.categoryIds.length > 0 ? CATEGORY_NUMBER_BY_ID[filters.categoryIds[0]] : undefined;

    const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
      q: filters.search,
      category_id: firstCategoryNumber,
      district_id: filters.districtId ? Number(filters.districtId) : undefined,
      max_price: filters.maxPrice,
      min_rating: filters.minRating,
      facilities: facilityNames.length > 0 ? facilityNames : undefined,
      crowd_level: filters.crowdLevels.length > 0 ? filters.crowdLevels.join(",") : undefined,
      page: query.page,
      per_page: Math.min(query.pageSize, 50),
    });

    const totalItems = res.meta.total;
    const pageSize = res.meta.per_page || query.pageSize;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

    return {
      items: res.data.map(mapBackendItemToCard),
      page: res.meta.page,
      pageSize,
      totalItems,
      totalPages,
      filters,
    };
  }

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

export async function getPublicDestinationBySlug(slug: string): Promise<DestinationCardItem | null> {
  if (!USE_MOCK) {
    try {
      const detail = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
      return mapBackendItemToCard(detail);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
    }
  }
  const destination = getMockPublicDestinations().find((d) => d.slug === slug);
  return destination ? toCard(destination) : null;
}

export async function getPublicDestinationSlugs(): Promise<string[]> {
  if (!USE_MOCK) {
    try {
      const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
        per_page: 50,
      });
      if (res.data.length > 0) return res.data.map((d) => d.slug);
    } catch {
      // Fallback ke mock slugs agar next build tetap bisa prerender saat backend offline
    }
  }
  return getMockPublicDestinations().map((d) => d.slug);
}

export async function getPublicDestinationDetail(
  slug: string,
  simulate?: MockSimulation
): Promise<PublicDestinationDetail | null> {
  if (!USE_MOCK) {
    try {
      const detail = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
      return mapBackendDetailToPublicDetail(detail);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat detail destinasi (simulasi).");

  const destination = findMockPublicDestination(slug);
  if (!destination) return null;

  const detail = getMockDestinationDetail(destination);
  if (simulate === "empty") {
    return { ...detail, crowd: undefined, reviewSummary: { average: 0, count: 0 } };
  }

  return { ...detail, reviewSummary: summarizeReviews(getMockDestinationReviews(destination)) };
}

/** Endpoint daftar ulasan belum tersedia di SDD 8.2 (bagian 8 PDF) — memakai mock sementara. */
export async function getPublicDestinationReviews(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationReviewsData> {
  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat ulasan destinasi (simulasi).");
  if (simulate === "empty") return { summary: { average: 0, count: 0 }, items: [] };

  const destination = findMockPublicDestination(slug);
  if (!destination) return { summary: { average: 0, count: 0 }, items: [] };

  const items = getMockDestinationReviews(destination);
  return { summary: summarizeReviews(items), items };
}

export async function getPublicRelatedBusinesses(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  if (!USE_MOCK) {
    try {
      const current = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
      const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
        district_id: current.district.id,
        per_page: 6,
      });
      return res.data
        .filter((d) => d.slug !== slug && d.category.id !== current.category.id)
        .slice(0, 4)
        .map(mapBackendItemToCard);
    } catch {
      return [];
    }
  }

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat usaha terkait (simulasi).");
  if (simulate === "empty") return [];

  const destination = findMockPublicDestination(slug);
  if (!destination) return [];
  return getMockRelatedDestinations(destination, getMockPublicDestinations()).map(toCard);
}

export async function getPublicSimilarDestinations(
  slug: string,
  simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  if (!USE_MOCK) {
    try {
      const current = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
      const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
        category_id: current.category.id,
        per_page: 6,
      });
      return res.data
        .filter((d) => d.slug !== slug)
        .slice(0, 4)
        .map(mapBackendItemToCard);
    } catch {
      return [];
    }
  }

  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat wisata serupa (simulasi).");
  if (simulate === "empty") return [];

  const destination = findMockPublicDestination(slug);
  if (!destination) return [];
  return getMockSimilarDestinations(destination, getMockPublicDestinations()).map(toCard);
}

/* ---------- Rating & Favorit (Endpoint Backend SDD 8.2) ---------- */

export async function rateDestination(
  destinationId: string,
  input: DestinationRatingInput
): Promise<BackendRatingResponse> {
  return apiSend<BackendRatingResponse>(PUBLIC_ENDPOINTS.rateDestination(destinationId), "POST", {
    score: input.rating,
    comment: input.comment || undefined,
  });
}

export async function setDestinationFavorite(
  destinationId: string,
  favorite: boolean
): Promise<{ destination_id: string; is_favorite: boolean }> {
  return apiSend<{ destination_id: string; is_favorite: boolean }>(
    PUBLIC_ENDPOINTS.favorite(destinationId),
    favorite ? "PUT" : "DELETE"
  );
}

/* ---------- Itinerary (Belum tersedia di backend, bagian 8 PDF) ---------- */

const findMockItinerary = (idOrSlug: string) =>
  getMockItineraryStore().find((itinerary) => itinerary.id === idOrSlug || itinerary.slug === idOrSlug) ?? null;

function toTimeValue(value: string, fallback: string) {
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return value;
  if (/^([01]\d|2[0-3])\.([0-5]\d)$/.test(value)) return value.replace(".", ":");
  return fallback;
}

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
    .replace(/[\u0300-\u036f]/g, "")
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

export async function getPublicItineraries(simulate?: MockSimulation): Promise<ItineraryListData> {
  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat itinerary (simulasi).");

  const items = simulate === "empty" ? [] : sortItineraries(getMockItineraryStore().map(withItinerarySummary));
  return { items, generatedAt: new Date().toISOString() };
}

export async function getPublicItinerary(
  idOrSlug: string,
  simulate?: MockSimulation
): Promise<ItineraryBuilderData | null> {
  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat itinerary (simulasi).");

  const found = findMockItinerary(idOrSlug);
  if (!found) return null;

  const now = Date.now();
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

export async function getPublicItinerarySlugs(): Promise<string[]> {
  return getMockItineraryStore().map((itinerary) => itinerary.slug);
}

export async function createPublicItinerary(input: ItineraryCreateInput): Promise<ItineraryListItem> {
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
  await wait(300);
  const store = getMockItineraryStore();
  const existing = findMockItinerary(idOrSlug);
  if (!existing) throw new Error("NOT_FOUND: Itinerary tidak ditemukan.");

  const updated: Itinerary = { ...existing, title, updatedAt: new Date().toISOString() };
  setMockItineraryStore(store.map((item) => (item.id === existing.id ? updated : item)));
  return withItinerarySummary(updated);
}

export async function deletePublicItinerary(idOrSlug: string): Promise<void> {
  await wait(300);
  const store = getMockItineraryStore();
  const existing = findMockItinerary(idOrSlug);
  if (!existing) throw new Error("NOT_FOUND: Itinerary tidak ditemukan.");
  setMockItineraryStore(store.filter((item) => item.id !== existing.id));
}

/* ---------- Rekomendasi (Belum tersedia di backend, bagian 8 PDF) ---------- */

export async function getGeneralRecommendations(
  simulate?: MockSimulation
): Promise<GeneralRecommendationsData> {
  await wait(simulate === "slow" ? 2500 : 300);
  if (simulate === "error") throw new Error("Gagal memuat rekomendasi (simulasi).");

  return {
    items: simulate === "empty" ? [] : getMockGeneralRecommendations(),
    catalogSize: getMockPublicDestinations().length,
    generatedAt: new Date().toISOString(),
  };
}

export async function getPersonalRecommendations(
  simulate?: MockSimulation
): Promise<PersonalRecommendationsData> {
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
