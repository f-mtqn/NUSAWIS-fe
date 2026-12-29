/**
 * Service layer situs publik — SATU-SATUNYA tempat yang tahu sumber data publik.
 *
 * Semua data berasal dari backend NUSAWIS (/api/v1); tidak ada data lokal di frontend.
 * - GET /destinations, GET /destinations/{slug}, GET /categories, /districts, /facilities.
 * - GET /destinations/{slug}/ratings, POST /destinations/{id}/ratings, PUT/DELETE /me/favorites/{id}.
 * - Itinerary & itinerary cerdas: GET/POST/PUT/PATCH/DELETE /itineraries, /generate,
 *   /regenerate, /items/{id}/reroll. Respons backend dipetakan ke bentuk frontend di sini.
 */
import { cache } from "react";
import { ApiError } from "@/services/api";
import type { BackendCategoryCount, BackendDistrictCount, BackendNamed } from "@/types/backend";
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
  FavoritesData,
  GeneralRecommendationsData,
  HomeData,
  ItineraryBuilderData,
  ItineraryCategoryOption,
  ItineraryCreateInput,
  ItineraryDestinationOption,
  ItineraryGenerateInput,
  ItineraryListData,
  ItineraryListItem,
  ItineraryPace,
  ItineraryRegenerateInput,
  ItinerarySaveInput,
  ItineraryStop,
  PersonalizationProfile,
  PersonalRecommendationsData,
  ProfileDestination,
  PublicCategory,
  PublicCategoryId,
  PublicDestinationDetail,
  PublicDistrict,
  PublicFacility,
  ReviewRating,
} from "@/types/public";
import { EXPLORE_PRICE_SCALE, MIN_RATING_OPTIONS } from "@/lib/public-explore";
import {
  buildDateRange,
  buildItineraryDays,
  openingHoursForDate,
  withItinerarySummary,
} from "@/lib/public-itinerary";
import {
  buildPersonalRecommendationReasons,
  PERSONAL_CATEGORY_QUOTA,
  summarizeRecommendationCategories,
} from "@/lib/public-recommendations";
import { HOME_HERO, HOME_PROMO } from "@/constants/home";

/** Tetap diekspor agar halaman yang menerima ?simulate= tidak perlu diubah (tidak dipakai lagi). */
export type MockSimulation = "empty" | "error" | "slow";

export const PUBLIC_ENDPOINTS = {
  destinations: "/api/v1/destinations",
  destination: (slug: string) => `/api/v1/destinations/${encodeURIComponent(slug)}`,
  rateDestination: (id: string) => `/api/v1/destinations/${encodeURIComponent(id)}/ratings`,
  favorite: (id: string) => `/api/v1/me/favorites/${encodeURIComponent(id)}`,
  reviews: (slug: string) => `/api/v1/destinations/${encodeURIComponent(slug)}/ratings`,
  recommendations: "/api/v1/recommendations",
  /** SDD 8.2 + itinerary cerdas (generate / regenerate / reroll). */
  itineraries: "/api/v1/itineraries",
  itinerary: (id: string) => `/api/v1/itineraries/${encodeURIComponent(id)}`,
  itineraryItems: (id: string) => `/api/v1/itineraries/${encodeURIComponent(id)}/items`,
  generateItinerary: "/api/v1/itineraries/generate",
  regenerateItinerary: (id: string) => `/api/v1/itineraries/${encodeURIComponent(id)}/regenerate`,
  rerollItineraryItem: (id: string, itemId: string) =>
    `/api/v1/itineraries/${encodeURIComponent(id)}/items/${encodeURIComponent(itemId)}/reroll`,
  categories: "/api/v1/categories",
  districts: "/api/v1/districts",
  facilities: "/api/v1/facilities",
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


/* ---------- Data dasar & katalog ---------- */

/** cache() = sekali per request walau dipakai beberapa bagian halaman. */
const getCategories = cache(() => apiFetch<BackendCategoryCount[]>(PUBLIC_ENDPOINTS.categories));

/** Kategori dari backend + id angka (`category_id`), mis. untuk form ajukan usaha. */
export async function getPublicCategories(): Promise<Array<PublicCategory & { apiId: number }>> {
  return (await getCategories()).map((c) => ({ apiId: c.id, id: mapCategoryId(c), name: c.name }));
}

async function getPublicDistricts(): Promise<PublicDistrict[]> {
  const rows = await apiFetch<BackendDistrictCount[]>(PUBLIC_ENDPOINTS.districts);
  return rows.map(({ id, name }) => ({ id: String(id), name }));
}

/** Backend menyaring fasilitas berdasarkan nama; `id` hanya bentuk ringkasnya untuk URL. */
async function getPublicFacilities(): Promise<PublicFacility[]> {
  const rows = await apiFetch<BackendNamed[]>(PUBLIC_ENDPOINTS.facilities);
  return rows.map(({ name }) => ({ id: toFacilityId(name), name }));
}

/** Seluruh destinasi terbit (untuk pemilih destinasi di builder itinerary & halaman Favorit). */
async function getAllDestinations(): Promise<BackendDestinationItem[]> {
  const items: BackendDestinationItem[] = [];
  const perPage = 50;
  for (let page = 1; page <= 40; page++) {
    const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, { per_page: perPage, page });
    items.push(...res.data);
    if (page * perPage >= res.meta.total || res.data.length === 0) break;
  }
  return items;
}

/**
 * Detail destinasi. cache() wajib: backend mencatat setiap GET detail sebagai satu kunjungan,
 * sedangkan satu halaman detail membutuhkannya di beberapa bagian.
 */
const getDetail = cache((slug: string) => apiFetch<BackendDestinationDetail>(PUBLIC_ENDPOINTS.destination(slug)));

/* ---------- Beranda ---------- */

export async function getHomeData(_simulate?: MockSimulation): Promise<HomeData> {
  const [res, categories] = await Promise.all([
    apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, { per_page: 12, sort: "rating" }),
    getPublicCategories(),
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
    categories: categories.map(({ id, name }) => ({ id, name })),
    popular: res.data.map(mapBackendItemToCard),
    crowd,
    generatedAt: new Date().toISOString(),
  };
}

/* ---------- Jelajahi ---------- */

/** Bagian yang gagal dimuat menjadi kosong; hasil pencarian tetap menampilkan error state-nya sendiri. */
export const getExploreFilterOptions = cache(async (): Promise<ExploreFilterOptions> => {
  const [categories, districts, facilities] = await Promise.all([
    getPublicCategories().catch(() => []),
    getPublicDistricts().catch(() => []),
    getPublicFacilities().catch(() => []),
  ]);
  return {
    categories: categories.map(({ id, name }) => ({ id, name })),
    districts,
    facilities,
    price: EXPLORE_PRICE_SCALE,
    ratings: MIN_RATING_OPTIONS,
  };
});

/** Buang pilihan di URL yang tidak ada di data backend (mis. tautan lama). */
function sanitizeFilters(query: ExploreQuery, options: ExploreFilterOptions): ExploreFilters {
  const known = (list: { id: string }[], id?: string) => (list.some((item) => item.id === id) ? id : undefined);
  return {
    search: query.search,
    categoryId: known(options.categories, query.categoryId),
    districtId: known(options.districts, query.districtId),
    maxPrice: query.maxPrice,
    facilityIds: query.facilityIds.filter((id) => known(options.facilities, id)),
    crowdLevels: query.crowdLevels,
    minRating: query.minRating,
    // Tanpa kata kunci, "relevansi" tidak berarti apa-apa: pakai bawaan
    sort: query.sort === "relevance" && !query.search ? undefined : query.sort,
    groupBy: query.groupBy,
  };
}

export async function searchDestinations(query: ExploreQuery, _simulate?: MockSimulation): Promise<ExploreResult> {
  const [options, categories] = await Promise.all([getExploreFilterOptions(), getPublicCategories()]);
  const filters = sanitizeFilters(query, options);

  const res = await apiFetch<BackendDestinationListResponse>(PUBLIC_ENDPOINTS.destinations, {
    q: filters.search,
    category_id: categories.find((c) => c.id === filters.categoryId)?.apiId,
    district_id: filters.districtId ? Number(filters.districtId) : undefined,
    max_price: filters.maxPrice,
    min_rating: filters.minRating,
    // Wajib punya semua fasilitas yang dipilih; dikirim berulang dengan nama aslinya
    facilities: options.facilities.filter((f) => filters.facilityIds.includes(f.id)).map((f) => f.name),
    crowd_level: filters.crowdLevels,
    sort: filters.sort,
    group_by: filters.groupBy,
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
    return mapBackendItemToCard(await getDetail(slug));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function getPublicDestinationDetail(
  slug: string,
  _simulate?: MockSimulation
): Promise<PublicDestinationDetail | null> {
  try {
    return mapBackendDetailToPublicDetail(await getDetail(slug));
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
  is_mine: boolean;
}

/** 50 ulasan terbaru (batas satu halaman backend). Nama pengulas sudah disamarkan backend. */
export async function getPublicDestinationReviews(
  slug: string,
  _simulate?: MockSimulation
): Promise<DestinationReviewsData> {
  const [detail, res] = await Promise.all([
    getDetail(slug),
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
      isMine: r.is_mine,
    })),
  };
}

export async function getPublicRelatedBusinesses(
  slug: string,
  _simulate?: MockSimulation
): Promise<DestinationCardItem[]> {
  const current = await getDetail(slug);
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
  const current = await getDetail(slug);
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

/* ---------- Itinerary & itinerary cerdas (SDD 7.7 / 8.2) ---------- */

interface BackendItineraryItem {
  id: string;
  day_no: number;
  date: string;
  start_time: string | null;
  end_time: string | null;
  est_cost: number;
  note: string | null;
  source: "AUTO" | "MANUAL";
  reason: string | null;
  destination: {
    id: string;
    name: string;
    slug: string;
    category: { id: number; name: string; slug: string };
    district: { id: number; name: string };
    price_min: number | null;
    price_max: number | null;
    open_hours: Record<string, unknown> | null;
    crowd: { level: CrowdLevel | null; updated_at: string | null } | null;
  };
}

interface BackendItinerarySummary {
  id: string;
  title: string;
  start_date: string;
  end_date: string;
  num_people: number;
  budget_limit: number | null;
  updated_at: string;
}

interface BackendItineraryDetail extends BackendItinerarySummary {
  preferences: { pace?: ItineraryPace; category_ids?: number[]; district_ids?: number[] } | null;
  items: BackendItineraryItem[];
  notes?: string[];
}

/** "09:00:00" -> "09:00"; "" = jam belum diisi. */
const hhmm = (time: string | null | undefined) => time?.slice(0, 5) ?? "";

function mapBackendItineraryItem(item: BackendItineraryItem): ItineraryStop {
  const d = item.destination;
  return {
    id: item.id,
    destinationId: d.id,
    destinationSlug: d.slug,
    destinationName: d.name,
    category: { id: mapCategoryId(d.category), name: d.category.name },
    district: { id: String(d.district.id), name: d.district.name },
    openingHours: openingHoursForDate(d.open_hours, item.date),
    startTime: hhmm(item.start_time),
    endTime: hhmm(item.end_time),
    costPerPerson: item.est_cost,
    crowdLevel: d.crowd?.level ?? null,
    crowdUpdatedAt: d.crowd?.updated_at ?? undefined,
    source: item.source,
    reason: item.reason ?? undefined,
  };
}

/** Respons backend -> bentuk itinerary frontend (jadwal dikelompokkan per tanggal). */
function mapBackendItinerary(detail: BackendItineraryDetail): ItineraryListItem {
  const days = buildItineraryDays(detail.start_date, detail.end_date).map((day) => ({
    ...day,
    stops: detail.items.filter((item) => item.date === day.date).map(mapBackendItineraryItem),
  }));
  const prefs = detail.preferences;
  return withItinerarySummary({
    id: detail.id,
    slug: detail.id,
    title: detail.title,
    startDate: detail.start_date,
    endDate: detail.end_date,
    participants: detail.num_people,
    budget: detail.budget_limit ?? 0,
    days,
    updatedAt: detail.updated_at,
    preferences: prefs
      ? { pace: prefs.pace ?? "SEDANG", categoryIds: prefs.category_ids ?? [], districtIds: prefs.district_ids ?? [] }
      : null,
  });
}

/** Frontend -> PUT /itineraries/{id}: data perjalanan + seluruh jadwal sekaligus. */
function toBackendSave(input: ItinerarySaveInput) {
  const dayIndex = new Map(buildDateRange(input.startDate, input.endDate).map((date, i) => [date, i + 1]));
  return {
    title: input.title,
    start_date: input.startDate,
    end_date: input.endDate,
    num_people: input.participants,
    budget_limit: input.budget,
    items: input.days.flatMap((day) => {
      const dayNo = dayIndex.get(day.date);
      if (!dayNo) return [];
      return day.stops.map((stop) => ({
        destination_id: stop.destinationId,
        day_no: dayNo,
        start_time: stop.startTime || null,
        end_time: stop.endTime || null,
        est_cost: stop.costPerPerson,
        source: stop.source ?? "MANUAL",
        reason: stop.source === "AUTO" ? stop.reason ?? null : null,
      }));
    }),
  };
}

export async function getPublicItineraries(_simulate?: MockSimulation): Promise<ItineraryListData> {
  const res = await apiFetch<{ data: BackendItinerarySummary[] }>(PUBLIC_ENDPOINTS.itineraries, { per_page: 50 });
  // Kartu butuh jumlah destinasi & ringkasan budget per hari -> ambil detail tiap itinerary.
  const details = await Promise.all(
    res.data.map((item) => apiFetch<BackendItineraryDetail>(PUBLIC_ENDPOINTS.itinerary(item.id)))
  );
  return { items: details.map(mapBackendItinerary), generatedAt: new Date().toISOString() };
}

/** Pilihan destinasi untuk builder = seluruh destinasi terbit dari backend. */
async function getItineraryDestinationOptions(): Promise<ItineraryDestinationOption[]> {
  return (await getAllDestinations()).map((item) => {
    const card = mapBackendItemToCard(item);
    return {
      id: card.id,
      slug: card.slug,
      name: card.name,
      category: card.category,
      district: card.district,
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

/** Kategori untuk pilihan "yang kamu suka" (GET /categories, publik). */
export async function getItineraryCategoryOptions(): Promise<ItineraryCategoryOption[]> {
  return (await getCategories()).map((row) => ({ id: row.id, slug: row.slug, name: row.name, destinationCount: row.destination_count }));
}

export async function getPublicItinerary(
  id: string,
  _simulate?: MockSimulation
): Promise<ItineraryBuilderData | null> {
  let detail: BackendItineraryDetail;
  try {
    detail = await apiFetch<BackendItineraryDetail>(PUBLIC_ENDPOINTS.itinerary(id));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 422)) return null;
    throw err;
  }
  const [destinations, categories] = await Promise.all([
    getItineraryDestinationOptions(),
    getItineraryCategoryOptions(),
  ]);
  return {
    itinerary: mapBackendItinerary(detail),
    destinations,
    categories,
    generatedAt: new Date().toISOString(),
  };
}

export async function createPublicItinerary(input: ItineraryCreateInput): Promise<ItineraryListItem> {
  const detail = await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.itineraries, "POST", {
    title: input.title,
    start_date: input.startDate,
    end_date: input.endDate,
    num_people: input.participants,
    budget_limit: input.budget,
  });
  return mapBackendItinerary(detail);
}

export async function updatePublicItinerary(id: string, input: ItinerarySaveInput): Promise<ItineraryListItem> {
  return mapBackendItinerary(await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.itinerary(id), "PUT", toBackendSave(input)));
}

export async function renamePublicItinerary(id: string, title: string): Promise<ItineraryListItem> {
  return mapBackendItinerary(await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.itinerary(id), "PATCH", { title }));
}

export async function deletePublicItinerary(id: string): Promise<void> {
  await apiSend<null>(PUBLIC_ENDPOINTS.itinerary(id), "DELETE");
}

export interface SmartItineraryResult {
  itinerary: ItineraryListItem;
  notes: string[];
}

/** Itinerary cerdas: dibuat otomatis dari budget + rekomendasi + kategori yang disukai. */
export async function generatePublicItinerary(input: ItineraryGenerateInput): Promise<SmartItineraryResult> {
  const detail = await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.generateItinerary, "POST", {
    title: input.title || null,
    start_date: input.startDate,
    end_date: input.endDate,
    num_people: input.participants,
    budget_limit: input.budget,
    pace: input.pace,
    category_ids: input.categoryIds,
  });
  return { itinerary: mapBackendItinerary(detail), notes: detail.notes ?? [] };
}

/** Acak ulang semua jadwal otomatis (jadwal manual dipertahankan). */
export async function regeneratePublicItinerary(
  id: string,
  input: ItineraryRegenerateInput
): Promise<SmartItineraryResult> {
  const detail = await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.regenerateItinerary(id), "POST", {
    ...(input.pace ? { pace: input.pace } : {}),
    ...(input.categoryIds ? { category_ids: input.categoryIds } : {}),
  });
  return { itinerary: mapBackendItinerary(detail), notes: detail.notes ?? [] };
}

/** Ganti satu jadwal dengan alternatif lain. */
export async function rerollPublicItineraryStop(id: string, itemId: string): Promise<SmartItineraryResult> {
  const detail = await apiSend<BackendItineraryDetail>(PUBLIC_ENDPOINTS.rerollItineraryItem(id, itemId), "POST", {});
  return { itinerary: mapBackendItinerary(detail), notes: detail.notes ?? [] };
}

/* ---------- Rekomendasi (SDD 7.5 / 7.6 / 8.2) ---------- */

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

interface BackendProfileDestination {
  slug: string;
  name: string;
  category: { id: number; name: string; slug: string };
  district: { id: number; name: string };
}

interface BackendPersonalRecommendations {
  data: Array<BackendDestinationItem & { score: number; quality_score: number }>;
  /** null = bukan Wisatawan yang login (tamu, Pengelola, Admin). */
  profile: {
    favorites: BackendProfileDestination[];
    ratings: Array<BackendProfileDestination & { score: number }>;
  } | null;
}

const mapProfileDestination = (d: BackendProfileDestination): ProfileDestination => ({
  slug: d.slug,
  category: { id: mapCategoryId(d.category), name: d.category.name },
  district: { id: String(d.district.id), name: d.district.name },
});

/**
 * GET /recommendations untuk Wisatawan yang login. Backend membedakan global / personal dari
 * sesi (cookie). Return null kalau tidak ada profil (tamu, Pengelola, Admin).
 */
export async function getPersonalRecommendations(
  _simulate?: MockSimulation
): Promise<PersonalRecommendationsData | null> {
  const res = await apiFetch<BackendPersonalRecommendations>(PUBLIC_ENDPOINTS.recommendations, { limit: 10 });
  if (!res.profile) return null;

  const favoriteDestinations = res.profile.favorites.map(mapProfileDestination);
  const ratedDestinations = res.profile.ratings.map((r) => ({
    destination: mapProfileDestination(r),
    rating: r.score as ReviewRating,
  }));
  const profile: PersonalizationProfile = {
    favoriteSlugs: favoriteDestinations.map((d) => d.slug),
    ratings: ratedDestinations.map((r) => ({ destinationSlug: r.destination.slug, rating: r.rating })),
  };

  const slots = new Map<PublicCategoryId, number>();
  const items = res.data.map((item, index) => {
    const destination = mapBackendItemToCard(item);
    const categorySlot = (slots.get(destination.category.id) ?? 0) + 1;
    slots.set(destination.category.id, categorySlot);
    const qualityScore = Math.round(item.quality_score);
    return {
      rank: index + 1,
      destination,
      qualityScore,
      categorySlot,
      categoryQuota: PERSONAL_CATEGORY_QUOTA,
      reasons: buildPersonalRecommendationReasons({
        destination,
        profile,
        favoriteDestinations,
        ratedDestinations,
        qualityScore,
        categorySlot,
      }),
    };
  });

  return {
    profile,
    items,
    categories: summarizeRecommendationCategories(items.map((item) => item.destination)),
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Favorit milik Wisatawan yang login. SDD tidak punya endpoint daftar favorit; daftarnya ikut
 * di `profile` respons rekomendasi personal (cache-nya dibuang backend saat favorit berubah).
 * null = tidak ada profil (tamu, Pengelola, Admin).
 */
async function getFavoriteProfile(): Promise<BackendProfileDestination[] | null> {
  const res = await apiFetch<BackendPersonalRecommendations>(PUBLIC_ENDPOINTS.recommendations, { limit: 10 });
  return res.profile?.favorites ?? null;
}

export async function getFavoriteSlugs(): Promise<string[]> {
  return ((await getFavoriteProfile()) ?? []).map((d) => d.slug);
}

export async function getMyFavorites(): Promise<FavoritesData | null> {
  const favorites = await getFavoriteProfile();
  if (!favorites) return null;
  if (favorites.length === 0) return { items: [], unavailable: [] };

  // Profil hanya memuat nama & kategori; isi kartu (foto, harga, rating) dari daftar destinasi
  const published = new Map((await getAllDestinations()).map((d) => [d.slug, d]));
  return {
    items: favorites.flatMap((f) => published.get(f.slug) ?? []).map(mapBackendItemToCard),
    unavailable: favorites.filter((f) => !published.has(f.slug)).map((f) => f.name),
  };
}

export type { CrowdLevel };
