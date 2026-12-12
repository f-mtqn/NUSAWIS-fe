/**
 * Pemetaan state halaman Jelajahi <-> query string URL, plus pencocokan filter.
 * Fungsi murni (tanpa React) sehingga dipakai bersama oleh halaman (server),
 * komponen klien, dan service mock. URL adalah sumber kebenaran filter & paginasi.
 *
 *   /jelajahi?q=danau&kategori=objek-wisata&kategori=kuliner&kecamatan=seroja
 *            &harga=150000&fasilitas=parkir&keramaian=sepi&rating=4.5&halaman=2
 *
 * Nilai bawaan tidak ditulis ke URL; nilai tidak valid diabaikan.
 */
import type {
  CrowdLevel,
  ExploreFilters,
  ExploreQuery,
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
  page: "halaman",
  simulate: "simulate",
} as const;

/** Skala slider "Harga maksimum". Nilai = max berarti "Semua harga". */
export const EXPLORE_PRICE_SCALE: PriceScale = { min: 0, max: 500_000, step: 5_000 };

export const MIN_RATING_OPTIONS: { value: MinRating; label: string }[] = [
  { value: 4, label: "4,0+" },
  { value: 4.5, label: "4,5+" },
];

const CATEGORY_IDS: PublicCategoryId[] = [
  "objek-wisata",
  "kuliner",
  "akomodasi",
  "transportasi",
  "jasa-pemandu",
  "kegiatan-layanan",
];
const CROWD_LEVELS: CrowdLevel[] = ["SEPI", "SEDANG", "RAMAI"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const EMPTY_EXPLORE_FILTERS: ExploreFilters = { categoryIds: [], facilityIds: [], crowdLevels: [] };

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

  const priceNumber = Number.parseInt(first(params[EXPLORE_PARAMS.price]) ?? "", 10);
  const maxPrice =
    Number.isFinite(priceNumber) && priceNumber >= EXPLORE_PRICE_SCALE.min && priceNumber < EXPLORE_PRICE_SCALE.max
      ? priceNumber
      : undefined;

  const ratingNumber = Number.parseFloat(first(params[EXPLORE_PARAMS.rating]) ?? "");
  const minRating = MIN_RATING_OPTIONS.find((o) => o.value === ratingNumber)?.value;

  const pageNumber = Number.parseInt(first(params[EXPLORE_PARAMS.page]) ?? "", 10);

  return {
    query: {
      search,
      categoryIds: unique(all(params[EXPLORE_PARAMS.category])).filter((id): id is PublicCategoryId =>
        CATEGORY_IDS.includes(id as PublicCategoryId)
      ),
      districtId: [first(params[EXPLORE_PARAMS.district])].find((id) => id && SLUG.test(id)),
      maxPrice,
      facilityIds: unique(all(params[EXPLORE_PARAMS.facility])).filter((id) => SLUG.test(id)),
      crowdLevels: unique(all(params[EXPLORE_PARAMS.crowd]).map((v) => v.toUpperCase())).filter((v): v is CrowdLevel =>
        CROWD_LEVELS.includes(v as CrowdLevel)
      ),
      minRating,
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
  filters.categoryIds?.forEach((id) => search.append(EXPLORE_PARAMS.category, id));
  if (filters.districtId) search.set(EXPLORE_PARAMS.district, filters.districtId);
  if (filters.maxPrice !== undefined && filters.maxPrice < EXPLORE_PRICE_SCALE.max) {
    search.set(EXPLORE_PARAMS.price, String(filters.maxPrice));
  }
  filters.facilityIds?.forEach((id) => search.append(EXPLORE_PARAMS.facility, id));
  filters.crowdLevels?.forEach((level) => search.append(EXPLORE_PARAMS.crowd, level.toLowerCase()));
  if (filters.minRating) search.set(EXPLORE_PARAMS.rating, String(filters.minRating));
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
    filters.categoryIds.length +
    (filters.districtId ? 1 : 0) +
    (filters.maxPrice !== undefined ? 1 : 0) +
    filters.facilityIds.length +
    filters.crowdLevels.length +
    (filters.minRating ? 1 : 0)
  );
}

/* ---------- Pencocokan ---------- */

/** Huruf kecil, tanpa diakritik & tanda baca, spasi dirapikan. */
export const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Aturan:
 * - kata kunci: setiap kata harus muncul di nama/kategori/kecamatan/kata kunci;
 * - antarjenis filter digabung DAN;
 * - kategori & tingkat keramaian: salah satu yang dipilih (ATAU);
 * - fasilitas: harus memiliki SEMUA fasilitas yang dipilih;
 * - harga: harga terendah destinasi ≤ harga maksimum.
 */
export function matchesExploreFilters(destination: PublicDestination, filters: ExploreFilters) {
  if (filters.search) {
    const haystack = normalizeText(
      [
        destination.name,
        destination.category.name,
        destination.district.name,
        `kec ${destination.district.name}`,
        ...destination.keywords,
      ].join(" ")
    );
    const words = normalizeText(filters.search).split(" ").filter(Boolean);
    if (!words.every((w) => haystack.includes(w))) return false;
  }
  if (filters.categoryIds.length > 0 && !filters.categoryIds.includes(destination.category.id)) return false;
  if (filters.districtId && destination.district.id !== filters.districtId) return false;
  if (filters.maxPrice !== undefined && destination.price.min > filters.maxPrice) return false;
  if (!filters.facilityIds.every((id) => destination.facilityIds.includes(id))) return false;
  if (filters.crowdLevels.length > 0 && !filters.crowdLevels.includes(destination.crowdLevel)) return false;
  if (filters.minRating && destination.rating < filters.minRating) return false;
  return true;
}
