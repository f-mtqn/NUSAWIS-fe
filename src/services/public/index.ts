/**
 * Service layer situs publik — SATU-SATUNYA tempat yang tahu sumber data publik.
 *
 * Semua data berasal dari backend NUSAWIS (/api/v1); tidak ada data lokal di frontend.
 * - Sudah tersedia di backend: GET /destinations, GET /destinations/{slug},
 *   POST /destinations/{id}/ratings, PUT/DELETE /me/favorites/{id}.
 * - Belum tersedia (SDD 8.2): itinerary, rekomendasi, daftar ulasan. Fungsi-fungsinya
 *   sudah memanggil endpoint backend; selama endpoint belum ada halaman menampilkan
 *   error state. Bentuk respons yang diharapkan ditulis di tiap fungsi.
 */
import { cache } from "react";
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
  ItineraryBuilderData,
  ItineraryCreateInput,
  ItineraryDestinationOption,
  ItineraryListData,
  ItineraryListItem,
  ItinerarySaveInput,
  PersonalRecommendationsData,
  PublicCategory,
  PublicCategoryId,
  PublicDestinationDetail,
  PublicDistrict,
} from "@/types/public";
import { EXPLORE_PRICE_SCALE, MIN_RATING_OPTIONS } from "@/lib/public-explore";
import { HOME_HERO, HOME_PROMO } from "@/constants/home";

/** Tetap diekspor agar halaman yang menerima ?simulate= tidak perlu diubah (tidak dipakai lagi). */
export type MockSimulation = "empty" | "error" | "slow";

export const PUBLIC_ENDPOINTS = {
  destinations: "/api/v1/destinations",
  destination: (slug: string) => `/api/v1/destinations/${encodeURIComponent(slug)}`,
  rateDestination: (id: string) => `/api/v1/destinations/${encodeURIComponent(id)}/ratings`,
  favorite: (id: string) => `/api/v1/me/favorites/${encodeURIComponent(id)}`,
  /** Belum ada di backend — daftar ulasan publik satu wisata. */
  reviews: (slug: string) => `/api/v1/destinations/${encodeURIComponent(slug)}/ratings`,
  /** SDD 8.2 — belum dibuat di backend. */
  recommendations: "/api/v1/recommendations",
  /** SDD 8.2 POST /itineraries; GET daftar & detail belum ada di SDD. */
  itineraries: "/api/v1/itineraries",
  itinerary: (id: string) => `/api/v1/itineraries/${encodeURIComponent(id)}`,
  itineraryItems: (id: string) => `/api/v1/itineraries/${encodeURIComponent(id)}/items`,
} as const;

type Query = Record<string, string | number | boolean | Array<string | number> | undefined | null>;

async function apiFetch<T>(endpoint: string, query?: Query): Promise<T> {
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

const toFacilityId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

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
  open_hours?: Record<string, unknown> | null;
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

/** id kategori frontend = `categories.slug` dari backend. */
const mapCategoryId = (cat: { id: number; slug: string }): PublicCategoryId => cat.slug;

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
    crowdLevel: item.crowd?.level ?? null,
    imageUrl: item.cover_photo_url ?? undefined,
    imageAlt: item.name,
  };
}

const toDot = (time: string) => time.trim().replace(":", ".");

/** Satu nilai jam buka: "08:00-16:00" atau { buka: "08:00", tutup: "16:00" }. */
function readHoursValue(value: unknown): { open: string; close: string } | null {
  if (typeof value === "string" && value.includes("-")) {
    const [open, close] = value.split("-");
    return { open: toDot(open), close: toDot(close) };
  }
  if (value && typeof value === "object") {
    const v = value as Record<string, unknown>;
    const open = v.buka ?? v.open;
    const close = v.tutup ?? v.close;
    if (typeof open === "string" && typeof close === "string") return { open: toDot(open), close: toDot(close) };
  }
  return null;
}

const DAY_LABEL = (key: string) =>
  key
    .replace(/_/g, " ")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("–");

/**
 * open_hours dari database bentuknya bebas, mis.
 * { "senin-jumat": { "buka": "10:00", "tutup": "21:00" }, "sabtu-minggu": {...} }
 * atau { "setiap_hari": "08:00-16:00" }.
 */
function parseOpenHours(openHours?: Record<string, unknown> | null): {
  days: string;
  open: string;
  close: string;
} | null {
  if (!openHours) return null;
  const entries = Object.entries(openHours)
    .map(([key, value]) => ({ key, hours: readHoursValue(value) }))
    .filter((e): e is { key: string; hours: { open: string; close: string } } => e.hours !== null);
  if (entries.length === 0) return null;

  const [first] = entries;
  const sameEveryDay = entries.every((e) => e.hours.open === first.hours.open && e.hours.close === first.hours.close);
  if (sameEveryDay) {
    const days = entries.length > 1 || first.key === "setiap_hari" ? "Setiap hari" : DAY_LABEL(first.key);
    return { days, ...first.hours };
  }
  return {
    days: entries.map((e) => `${DAY_LABEL(e.key)} ${e.hours.open}–${e.hours.close}`).join(" · "),
    ...first.hours,
  };
}

function formatAttributeValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (Array.isArray(value)) return value.map(formatAttributeValue).join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([k, v]) => `${k.replace(/_/g, " ")}: ${formatAttributeValue(v)}`)
      .join(", ");
  }
  return value === null || value === undefined ? "-" : String(value);
}

function mapBackendDetailToPublicDetail(d: BackendDestinationDetail): PublicDestinationDetail {
  const card = mapBackendItemToCard(d);
  const facilities = (d.facilities ?? []).map((name) => ({ id: toFacilityId(name), name }));
  const photos = (d.photos ?? []).map((p) => ({
    url: p.url,
    alt: p.caption || d.name,
  }));
  if (photos.length === 0 && d.cover_photo_url) {
    photos.push({ url: d.cover_photo_url, alt: d.name });
  }
  const hours = parseOpenHours(d.open_hours) ?? { days: "Jam buka belum diisi", open: "-", close: "-" };
  const attributes = Object.entries(d.attributes ?? {}).map(([key, value]) => ({
    label: key.replace(/_/g, " "),
    value: formatAttributeValue(value),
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


/* ---------- Katalog (kategori & kecamatan dari data destinasi backend) ---------- */

interface Catalog {
  items: BackendDestinationItem[];
  total: number;
  categories: Array<PublicCategory & { apiId: number }>;
  districts: PublicDistrict[];
}

/**
 * Belum ada endpoint daftar kategori / kecamatan di SDD 8.2, jadi keduanya dikumpulkan
 * dari seluruh destinasi terbit. cache() = sekali per request.
 */
const getCatalog = cache(async (): Promise<Catalog> => {
  const items: BackendDestinationItem[] = [];
  const perPage = 50;
  let total = 0;
  for (let page = 1; page <= 40; page++) {
    const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
      per_page: perPage,
      page,
    });
    total = res.meta.total;
    items.push(...res.data);
    if (page * perPage >= total || res.data.length === 0) break;
  }

  const categories = new Map<number, PublicCategory & { apiId: number }>();
  const districts = new Map<string, PublicDistrict>();
  for (const item of items) {
    if (!categories.has(item.category.id)) {
      categories.set(item.category.id, {
        apiId: item.category.id,
        id: mapCategoryId(item.category),
        name: item.category.name,
      });
    }
    const districtId = String(item.district.id);
    if (!districts.has(districtId)) districts.set(districtId, { id: districtId, name: item.district.name });
  }

  return {
    items,
    total,
    categories: [...categories.values()].sort((a, b) => a.apiId - b.apiId),
    districts: [...districts.values()].sort((a, b) => a.name.localeCompare(b.name, "id")),
  };
});

/** Kategori dari backend + id angka (`category_id`), mis. untuk form ajukan usaha. */
export async function getPublicCategories(): Promise<Array<PublicCategory & { apiId: number }>> {
  return (await getCatalog()).categories;
}

/* ---------- Beranda ---------- */

export async function getHomeData(_simulate?: MockSimulation): Promise<HomeData> {
  const [res, catalog] = await Promise.all([
    apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, { per_page: 12, sort: "rating" }),
    getCatalog(),
  ]);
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
    hero: HOME_HERO,
    promo: HOME_PROMO,
    categories: catalog.categories.map(({ id, name }) => ({ id, name })),
    popular: res.data.map(mapBackendItemToCard),
    crowd,
    generatedAt: new Date().toISOString(),
  };
}

/* ---------- Jelajahi ---------- */

export async function getExploreFilterOptions(): Promise<ExploreFilterOptions> {
  let catalog: Catalog | null = null;
  try {
    catalog = await getCatalog();
  } catch {
    // Backend mati: opsi filter kosong, hasil pencarian menampilkan error state.
  }
  return {
    categories: catalog?.categories.map(({ id, name }) => ({ id, name })) ?? [],
    districts: catalog?.districts ?? [],
    // Daftar fasilitas belum tersedia di backend (tidak ada di respons daftar & SDD 8.2).
    facilities: [],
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
    facilityIds: [],
    crowdLevels: query.crowdLevels,
    minRating: query.minRating,
  };
}

export async function searchDestinations(query: ExploreQuery, _simulate?: MockSimulation): Promise<ExploreResult> {
  const [options, catalog] = await Promise.all([getExploreFilterOptions(), getCatalog()]);
  const filters = sanitizeFilters(query, options);
  // Backend hanya menerima satu category_id; kategori pertama yang dipilih yang dipakai.
  const categoryId = filters.categoryIds[0]
    ? catalog.categories.find((c) => c.id === filters.categoryIds[0])?.apiId
    : undefined;

  const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
    q: filters.search,
    category_id: categoryId,
    district_id: filters.districtId ? Number(filters.districtId) : undefined,
    max_price: filters.maxPrice,
    min_rating: filters.minRating,
    crowd_level: filters.crowdLevels.length > 0 ? filters.crowdLevels.join(",") : undefined,
    page: query.page,
    per_page: Math.min(query.pageSize, 50),
  });

  const pageSize = res.meta.per_page || query.pageSize;
  return {
    items: res.data.map(mapBackendItemToCard),
    page: res.meta.page,
    pageSize,
    totalItems: res.meta.total,
    totalPages: Math.max(1, Math.ceil(res.meta.total / pageSize)),
    filters,
  };
}

/* ---------- Detail ---------- */

export async function getPublicDestinationBySlug(slug: string): Promise<DestinationCardItem | null> {
  try {
    return mapBackendItemToCard(await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug)));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function getPublicDestinationSlugs(): Promise<string[]> {
  try {
    const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, { per_page: 50 });
    return res.data.map((d) => d.slug);
  } catch {
    // Backend mati saat build: tidak ada halaman yang di-prerender, semua dirender saat diminta.
    return [];
  }
}

export async function getPublicDestinationDetail(
  slug: string,
  _simulate?: MockSimulation
): Promise<PublicDestinationDetail | null> {
  try {
    return mapBackendDetailToPublicDetail(await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug)));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

interface BackendReview {
  id: string;
  user_name: string;
  score: number;
  comment: string | null;
  created_at: string;
}

/**
 * Daftar ulasan publik. Endpoint belum ada di backend (tidak ada di SDD 8.2).
 * Respons yang diharapkan: { data: BackendReview[], meta } — selama belum ada, error state.
 */
export async function getPublicDestinationReviews(
  slug: string,
  _simulate?: MockSimulation
): Promise<DestinationReviewsData> {
  const [detail, res] = await Promise.all([
    apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug)),
    apiFetch<{ data: BackendReview[] }>(PUBLIC_ENDPOINTS.reviews(slug), { per_page: 50 }),
  ]);
  return {
    summary: { average: detail.avg_rating ?? 0, count: detail.rating_count ?? 0 },
    items: res.data.map((r) => ({
      id: r.id,
      destinationId: detail.id,
      authorName: r.user_name,
      rating: r.score as DestinationRatingInput["rating"],
      comment: r.comment ?? "",
      createdAt: r.created_at,
    })),
  };
}

export async function getPublicRelatedBusinesses(
  slug: string,
  _simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  const current = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
  const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
    district_id: current.district.id,
    per_page: 12,
  });
  return res.data
    .filter((d) => d.slug !== slug && d.category.id !== current.category.id)
    .slice(0, 4)
    .map(mapBackendItemToCard);
}

export async function getPublicSimilarDestinations(
  slug: string,
  _simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  const current = await apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug));
  const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
    category_id: current.category.id,
    per_page: 6,
  });
  return res.data
    .filter((d) => d.slug !== slug)
    .slice(0, 4)
    .map(mapBackendItemToCard);
}

/* ---------- Rating & Favorit (SDD 8.2) ---------- */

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

/* ---------- Itinerary (SDD 7.7 / 8.2 — belum dibuat di backend) ---------- */
/*
 * Respons backend diharapkan sudah berbentuk ItineraryListItem (lihat src/types/public.ts).
 * Selama endpoint belum ada, halaman itinerary menampilkan error state.
 */

export async function getPublicItineraries(_simulate?: MockSimulation): Promise<ItineraryListData> {
  const res = await apiFetch<{ data: ItineraryListItem[] }>(PUBLIC_ENDPOINTS.itineraries);
  return { items: res.data, generatedAt: new Date().toISOString() };
}

/** Pilihan destinasi untuk builder = seluruh destinasi terbit dari backend. */
async function getItineraryDestinationOptions(): Promise<ItineraryDestinationOption[]> {
  const catalog = await getCatalog();
  return catalog.items.map((item) => {
    const card = mapBackendItemToCard(item);
    return {
      id: card.id,
      slug: card.slug,
      name: card.name,
      category: card.category,
      district: card.district,
      // Jam buka hanya ada di detail; daftar tidak memuatnya.
      openingHours: { open: "00:00", close: "23:59" },
      // SDD 7.7: biaya default = (price_min + price_max) / 2
      estimatedCostPerPerson: Math.round((card.price.min + card.price.max) / 2),
      priceUnit: "per orang",
      crowdLevel: card.crowdLevel,
      crowdUpdatedAt: item.crowd?.updated_at ?? undefined,
      imageUrl: card.imageUrl,
      imageAlt: card.imageAlt,
    };
  });
}

export async function getPublicItinerary(
  id: string,
  _simulate?: MockSimulation
): Promise<ItineraryBuilderData | null> {
  let itinerary: ItineraryListItem;
  try {
    itinerary = await apiFetch<ItineraryListItem>(PUBLIC_ENDPOINTS.itinerary(id));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
  return {
    itinerary,
    destinations: await getItineraryDestinationOptions(),
    generatedAt: new Date().toISOString(),
  };
}

/** Itinerary milik user → tidak di-prerender saat build. */
export async function getPublicItinerarySlugs(): Promise<string[]> {
  return [];
}

export async function createPublicItinerary(input: ItineraryCreateInput): Promise<ItineraryListItem> {
  return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itineraries, "POST", input);
}

export async function updatePublicItinerary(id: string, input: ItinerarySaveInput): Promise<ItineraryListItem> {
  return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itineraryItems(id), "PATCH", input);
}

export async function renamePublicItinerary(id: string, title: string): Promise<ItineraryListItem> {
  return apiSend<ItineraryListItem>(PUBLIC_ENDPOINTS.itinerary(id), "PATCH", { title });
}

export async function deletePublicItinerary(id: string): Promise<void> {
  await apiSend<null>(PUBLIC_ENDPOINTS.itinerary(id), "DELETE");
}

/* ---------- Rekomendasi (SDD 7.5 / 7.6 / 8.2 — belum dibuat di backend) ---------- */

/** GET /recommendations untuk tamu (global). Respons diharapkan { data: DestinationListItem[], meta }. */
export async function getGeneralRecommendations(_simulate?: MockSimulation): Promise<GeneralRecommendationsData> {
  const [res, catalog] = await Promise.all([
    apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.recommendations),
    apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, { per_page: 1 }),
  ]);
  return {
    items: res.data.map(mapBackendItemToCard),
    catalogSize: catalog.meta.total,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * GET /recommendations untuk user login (personal). Respons diharapkan sudah berbentuk
 * PersonalRecommendationsData (profil, alasan, kuota kategori) — bentuknya disepakati dengan backend.
 */
export async function getPersonalRecommendations(_simulate?: MockSimulation): Promise<PersonalRecommendationsData> {
  // Backend membedakan global / personal dari sesi login (cookie), bukan dari parameter.
  return apiFetch<PersonalRecommendationsData>(PUBLIC_ENDPOINTS.recommendations);
}

export type { CrowdLevel };
