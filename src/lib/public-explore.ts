/**
 * Pemetaan state halaman Jelajahi <-> query string URL, plus pencocokan filter.
 * Fungsi murni (tanpa React) sehingga dipakai bersama oleh halaman (server),
 * komponen klien, dan service. URL adalah sumber kebenaran filter & paginasi.
 *
 *   /jelajahi?q=danau&kategori=kuliner&kecamatan=3
 *            &harga=150000&fasilitas=parkir&keramaian=sepi&rating=4.5
 *            &urut=harga-terendah&kelompok=kategori&halaman=2
 *
 * Nilai bawaan tidak ditulis ke URL; nilai tidak valid diabaikan.
 */
import type {
  CrowdLevel,
  ExploreFilters,
  ExploreGroup,
  ExploreQuery,
  ExploreSort,
  MinRating,
  PriceScale,
  PublicCategoryId,
  PublicDestination,
} from "@/types/public";

export const EXPLORE_PATH = "/jelajahi";
export const EXPLORE_PAGE_SIZE = 6;
const MAX_SEARCH_LENGTH = 100;

export const EXPLORE_PARAMS = {
  search: "q",
  category: "kategori",
  district: "kecamatan",
  price: "harga",
  facility: "fasilitas",
  crowd: "keramaian",
  rating: "rating",
  sort: "urut",
  group: "kelompok",
  page: "halaman",
  simulate: "simulate",
} as const;

/** Skala slider "Harga maksimum". Digeser penuh = "Semua harga"; angka di atasnya bisa diketik. */
export const EXPLORE_PRICE_SCALE: PriceScale = { min: 0, max: 500_000, step: 5_000 };

/** Batas digit harga yang diketik; masih di bawah batas integer backend. */
export const PRICE_MAX_DIGITS = 9;

/** "150000" atau "150.000" → 150000; kosong / tidak valid → undefined (semua harga). */
export function parsePrice(text: string | undefined) {
  const value = text?.trim() ?? "";
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(value)) return undefined;
  const digits = value.replaceAll(".", "").replace(/^0+(?=\d)/, "");
  return digits.length <= PRICE_MAX_DIGITS ? Number(digits) : undefined;
}

export const MIN_RATING_OPTIONS: { value: MinRating; label: string }[] = [
  { value: 4, label: "4,0+" },
  { value: 4.5, label: "4,5+" },
];

/** `id` = nilai backend, `slug` = nilai di URL. */
export const EXPLORE_SORT_OPTIONS: { id: ExploreSort; slug: string; label: string }[] = [
  { id: "relevance", slug: "relevansi", label: "Paling relevan" },
  { id: "name", slug: "nama", label: "Nama A–Z" },
  { id: "rating", slug: "rating", label: "Rating tertinggi" },
  { id: "price_asc", slug: "harga-terendah", label: "Harga terendah" },
  { id: "price_desc", slug: "harga-tertinggi", label: "Harga tertinggi" },
  { id: "updated", slug: "terbaru", label: "Terbaru diperbarui" },
];

export const EXPLORE_GROUP_OPTIONS: { id: ExploreGroup; slug: string; label: string }[] = [
  { id: "category", slug: "kategori", label: "Kategori" },
  { id: "district", slug: "kecamatan", label: "Kecamatan" },
];

/** Urutan yang dipakai backend bila `sort` tidak dikirim. */
export const defaultExploreSort = (search?: string): ExploreSort => (search ? "relevance" : "name");

const CROWD_LEVELS: CrowdLevel[] = ["SEPI", "SEDANG", "RAMAI"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const EMPTY_EXPLORE_FILTERS: ExploreFilters = { facilityIds: [], crowdLevels: [] };

/* ---------- Parsing ---------- */

type RawParams = Record<string, string | string[] | undefined>;

const all = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value === undefined ? [] : [value])
    // Dukung juga bentuk dipisah koma: ?kategori=kuliner,akomodasi
    .flatMap((v) => v.split(","))
    .map((v) => v.trim())
    .filter(Boolean);
const first = (value: string | string[] | undefined) => all(value)[0];
const unique = <T,>(list: T[]) => [...new Set(list)];

export interface ExplorePageState {
  query: ExploreQuery;
  /** Simulasi mode mock (empty | error | slow), diteruskan saat navigasi */
  simulate?: string;
}

export function parseExploreParams(params: RawParams): ExplorePageState {
  const rawSearch = Array.isArray(params[EXPLORE_PARAMS.search])
    ? params[EXPLORE_PARAMS.search]![0]
    : (params[EXPLORE_PARAMS.search] as string | undefined);
  const search = rawSearch?.trim().replace(/\s+/g, " ").slice(0, MAX_SEARCH_LENGTH) || undefined;

  const ratingNumber = Number.parseFloat(first(params[EXPLORE_PARAMS.rating]) ?? "");
  const minRating = MIN_RATING_OPTIONS.find((o) => o.value === ratingNumber)?.value;

  const pageNumber = Number.parseInt(first(params[EXPLORE_PARAMS.page]) ?? "", 10);

  return {
    query: {
      search,
      categoryId: [first(params[EXPLORE_PARAMS.category])].find((id): id is PublicCategoryId => !!id && SLUG.test(id)),
      districtId: [first(params[EXPLORE_PARAMS.district])].find((id) => id && SLUG.test(id)),
      maxPrice: parsePrice(first(params[EXPLORE_PARAMS.price])),
      facilityIds: unique(all(params[EXPLORE_PARAMS.facility])).filter((id) => SLUG.test(id)),
      crowdLevels: unique(all(params[EXPLORE_PARAMS.crowd]).map((v) => v.toUpperCase())).filter((v): v is CrowdLevel =>
        CROWD_LEVELS.includes(v as CrowdLevel)
      ),
      minRating,
      sort: EXPLORE_SORT_OPTIONS.find((o) => o.slug === first(params[EXPLORE_PARAMS.sort]))?.id,
      groupBy: EXPLORE_GROUP_OPTIONS.find((o) => o.slug === first(params[EXPLORE_PARAMS.group]))?.id,
      page: Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
      pageSize: EXPLORE_PAGE_SIZE,
    },
    simulate: first(params[EXPLORE_PARAMS.simulate]),
  };
}

/* ---------- Membangun URL ---------- */

/** Query string ("?..." atau "") dari filter; halaman 1 & nilai bawaan tidak ditulis. */
export function buildExploreSearch(
  filters: Partial<ExploreFilters>,
  options: { page?: number; simulate?: string } = {}
) {
  const search = new URLSearchParams();
  const q = filters.search?.trim();
  if (q) search.set(EXPLORE_PARAMS.search, q);
  if (filters.categoryId) search.set(EXPLORE_PARAMS.category, filters.categoryId);
  if (filters.districtId) search.set(EXPLORE_PARAMS.district, filters.districtId);
  if (filters.maxPrice !== undefined) search.set(EXPLORE_PARAMS.price, String(filters.maxPrice));
  filters.facilityIds?.forEach((id) => search.append(EXPLORE_PARAMS.facility, id));
  filters.crowdLevels?.forEach((level) => search.append(EXPLORE_PARAMS.crowd, level.toLowerCase()));
  if (filters.minRating) search.set(EXPLORE_PARAMS.rating, String(filters.minRating));
  const sort = EXPLORE_SORT_OPTIONS.find((o) => o.id === filters.sort);
  if (sort) search.set(EXPLORE_PARAMS.sort, sort.slug);
  const group = EXPLORE_GROUP_OPTIONS.find((o) => o.id === filters.groupBy);
  if (group) search.set(EXPLORE_PARAMS.group, group.slug);
  if (options.page && options.page > 1) search.set(EXPLORE_PARAMS.page, String(options.page));
  if (options.simulate) search.set(EXPLORE_PARAMS.simulate, options.simulate);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const buildExploreHref = (filters: Partial<ExploreFilters>, options?: { page?: number; simulate?: string }) =>
  `${EXPLORE_PATH}${buildExploreSearch(filters, options)}`;

/** Jumlah filter aktif (tanpa kata kunci), untuk badge tombol filter mobile. */
export function countActiveFilters(filters: ExploreFilters) {
  return (
    (filters.categoryId ? 1 : 0) +
    (filters.districtId ? 1 : 0) +
    (filters.maxPrice !== undefined ? 1 : 0) +
    filters.facilityIds.length +
    filters.crowdLevels.length +
    (filters.minRating ? 1 : 0)
  );
}

/** Kosongkan semua filter; kata kunci, urutan, dan pengelompokan dipertahankan. */
export const withoutFilters = ({ search, sort, groupBy }: ExploreFilters): Partial<ExploreFilters> => ({ search, sort, groupBy });

/* ---------- Pencocokan ---------- */

/** Huruf kecil, tanpa diakritik & tanda baca, spasi dirapikan. */
export const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

