/**
 * Logika murni Kelola Kategori & Data Dasar: parameter URL, validasi
 * (dipakai klien DAN Server Action), serta helper ambang keramaian.
 * Tidak bergantung pada React maupun sumber data.
 */
import type {
  CategoryUpdateInput,
  CrowdLevel,
  CrowdThresholds,
  CrowdThresholdsInput,
  DistrictUpdateInput,
  FacilityInput,
  GeoBounds,
  MasterDataFieldErrors,
  MasterDataTab,
} from "@/types/admin";
import { isInsideBounds, parseDecimal } from "@/lib/admin-destination-form";

/* ---------- URL ---------- */

export const MASTER_DATA_PARAMS = { tab: "tab", search: "q", page: "halaman", simulate: "simulate" } as const;

export const MASTER_DATA_TABS: { id: MasterDataTab; label: string; searchLabel?: string }[] = [
  { id: "kategori", label: "Kategori", searchLabel: "kategori" },
  { id: "kecamatan", label: "Kecamatan", searchLabel: "kecamatan" },
  { id: "fasilitas", label: "Fasilitas", searchLabel: "fasilitas" },
  { id: "ambang", label: "Ambang Keramaian" },
];

export const DEFAULT_MASTER_DATA_TAB: MasterDataTab = "kategori";
export const MASTER_DATA_PAGE_SIZE = 10;
const MAX_SEARCH_LENGTH = 60;

export interface MasterDataPageState {
  tab: MasterDataTab;
  search: string;
  page: number;
  simulate?: string;
}

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

const read = (params: RawParams, key: string) => {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key];
  return (Array.isArray(value) ? value[0] : value) ?? undefined;
};

export const toMasterDataTab = (value?: string | null): MasterDataTab =>
  MASTER_DATA_TABS.find((t) => t.id === value)?.id ?? DEFAULT_MASTER_DATA_TAB;

export function parseMasterDataParams(params: RawParams): MasterDataPageState {
  const page = Number.parseInt(read(params, MASTER_DATA_PARAMS.page) ?? "", 10);
  return {
    tab: toMasterDataTab(read(params, MASTER_DATA_PARAMS.tab)),
    search: (read(params, MASTER_DATA_PARAMS.search) ?? "").slice(0, MAX_SEARCH_LENGTH),
    page: Number.isFinite(page) && page > 0 ? page : 1,
    simulate: read(params, MASTER_DATA_PARAMS.simulate) || undefined,
  };
}

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildMasterDataSearch(state: Partial<MasterDataPageState>) {
  const sp = new URLSearchParams();
  if (state.tab && state.tab !== DEFAULT_MASTER_DATA_TAB) sp.set(MASTER_DATA_PARAMS.tab, state.tab);
  const search = state.search?.trim();
  if (search) sp.set(MASTER_DATA_PARAMS.search, search);
  if (state.page && state.page > 1) sp.set(MASTER_DATA_PARAMS.page, String(state.page));
  if (state.simulate) sp.set(MASTER_DATA_PARAMS.simulate, state.simulate);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/* ---------- Pencarian & paginasi (klien; daftar data dasar kecil) ---------- */

export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

export function paginate<T>(items: T[], page: number, pageSize = MASTER_DATA_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    totalItems: items.length,
    from: items.length ? start + 1 : 0,
    to: Math.min(start + pageSize, items.length),
  };
}

/* ---------- Validasi ---------- */

export const MASTER_LIMITS = {
  description: { min: 10, max: 300 },
  districtName: { min: 3, max: 40 },
  facilityName: { min: 2, max: 40 },
  /** Selisih minimal batas SEPI dan RAMAI agar rentang SEDANG bermakna */
  thresholdGap: 5,
} as const;

const trim = (value: string) => value.replace(/\s+/g, " ").trim();

export function validateCategoryInput(input: CategoryUpdateInput): MasterDataFieldErrors {
  const errors: MasterDataFieldErrors = {};
  const { min, max } = MASTER_LIMITS.description;
  const length = trim(input.description).length;
  if (!length) errors.description = "Deskripsi wajib diisi.";
  else if (length < min) errors.description = `Deskripsi minimal ${min} karakter.`;
  else if (length > max) errors.description = `Deskripsi maksimal ${max} karakter.`;
  return errors;
}

export function validateDistrictInput(
  input: DistrictUpdateInput,
  context: { bounds: GeoBounds; otherNames: string[] }
): MasterDataFieldErrors {
  const errors: MasterDataFieldErrors = {};
  const name = trim(input.name);
  const { min, max } = MASTER_LIMITS.districtName;
  if (!name) errors.name = "Nama kecamatan wajib diisi.";
  else if (name.length < min || name.length > max) errors.name = `Nama kecamatan ${min}–${max} karakter.`;
  else if (!/^[\p{L}\s.'-]+$/u.test(name)) errors.name = "Nama hanya boleh berisi huruf, spasi, titik, atau tanda hubung.";
  else if (context.otherNames.some((n) => normalizeText(n) === normalizeText(name)))
    errors.name = "Nama kecamatan sudah dipakai.";

  const { lat, lng } = input.center;
  if (!Number.isFinite(lat)) errors["center.lat"] = "Lintang wajib berupa angka, mis. -7.245100.";
  else if (lat < -90 || lat > 90) errors["center.lat"] = "Lintang harus di antara -90 dan 90.";
  if (!Number.isFinite(lng)) errors["center.lng"] = "Bujur wajib berupa angka, mis. 110.385200.";
  else if (lng < -180 || lng > 180) errors["center.lng"] = "Bujur harus di antara -180 dan 180.";
  if (!errors["center.lat"] && !errors["center.lng"] && !isInsideBounds(input.center, context.bounds)) {
    errors["center.lat"] = "Titik tengah berada di luar wilayah Kabupaten ABC.";
  }
  return errors;
}

export function validateFacilityInput(input: FacilityInput, context: { otherNames: string[] }): MasterDataFieldErrors {
  const errors: MasterDataFieldErrors = {};
  const name = trim(input.name);
  const { min, max } = MASTER_LIMITS.facilityName;
  if (!name) errors.name = "Nama fasilitas wajib diisi.";
  else if (name.length < min || name.length > max) errors.name = `Nama fasilitas ${min}–${max} karakter.`;
  else if (context.otherNames.some((n) => normalizeText(n) === normalizeText(name)))
    errors.name = "Fasilitas dengan nama ini sudah ada.";
  return errors;
}

export function validateThresholdsInput(input: CrowdThresholdsInput): MasterDataFieldErrors {
  const errors: MasterDataFieldErrors = {};
  const { quietBelow, busyAbove } = input;
  const check = (value: number) =>
    !Number.isInteger(value) ? "Isi dengan bilangan bulat." : value < 1 || value > 99 ? "Isi antara 1 dan 99." : undefined;

  const quietError = check(quietBelow);
  const busyError = check(busyAbove);
  if (quietError) errors.quietBelow = quietError;
  if (busyError) errors.busyAbove = busyError;
  if (!quietError && !busyError && busyAbove - quietBelow < MASTER_LIMITS.thresholdGap) {
    errors.busyAbove = `Batas RAMAI harus minimal ${MASTER_LIMITS.thresholdGap} poin di atas batas SEPI (${quietBelow}%).`;
  }
  return errors;
}

/* ---------- Sanitasi input Server Action (unknown → tipe) ---------- */

const str = (value: unknown, max = 500) => (typeof value === "string" ? value.slice(0, max) : "");
const num = (value: unknown) =>
  typeof value === "number" ? value : typeof value === "string" ? parseDecimal(value) : Number.NaN;
/** "40" → 40; "4.5", "", "abc" → NaN (tanpa membuang karakter diam-diam) */
export const parseWholePercent = (value: string) => (/^\d{1,3}$/.test(value.trim()) ? Number(value.trim()) : Number.NaN);
const int = (value: unknown) =>
  typeof value === "number" ? value : typeof value === "string" ? parseWholePercent(value) : Number.NaN;
const obj = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

export const coerceCategoryInput = (raw: unknown): CategoryUpdateInput => ({
  description: trim(str(obj(raw).description, 1000)),
});

export function coerceDistrictInput(raw: unknown): DistrictUpdateInput {
  const r = obj(raw);
  const center = obj(r.center);
  return { name: trim(str(r.name, 100)), center: { lat: num(center.lat), lng: num(center.lng) } };
}

export function coerceFacilityInput(raw: unknown): FacilityInput {
  const r = obj(raw);
  return { name: trim(str(r.name, 100)), active: r.active !== false };
}

export function coerceThresholdsInput(raw: unknown): CrowdThresholdsInput {
  const r = obj(raw);
  return { quietBelow: int(r.quietBelow), busyAbove: int(r.busyAbove) };
}

export const isValidId = (id: unknown): id is string =>
  typeof id === "string" && /^[a-z0-9-]{1,64}$/.test(id);

/* ---------- Ambang keramaian ---------- */

export const CROWD_LEVELS: CrowdLevel[] = ["SEPI", "SEDANG", "RAMAI"];

export const CROWD_LEVEL_META: Record<CrowdLevel, { label: string; tone: "success" | "warning" | "danger"; hint: string }> = {
  SEPI: { label: "Sepi", tone: "success", hint: "Pengunjung leluasa, cocok untuk berkunjung." },
  SEDANG: { label: "Sedang", tone: "warning", hint: "Cukup ramai, antrean mungkin terjadi." },
  RAMAI: { label: "Ramai", tone: "danger", hint: "Mendekati kapasitas, sarankan waktu lain." },
};

/** Rentang persen tiap tingkat, dihitung dari dua batas. */
export function crowdRanges(t: Pick<CrowdThresholds, "quietBelow" | "busyAbove">) {
  return {
    SEPI: { from: 0, to: t.quietBelow, text: `<${t.quietBelow}%` },
    SEDANG: { from: t.quietBelow, to: t.busyAbove, text: `${t.quietBelow}–${t.busyAbove}%` },
    RAMAI: { from: t.busyAbove, to: 100, text: `>${t.busyAbove}%` },
  } satisfies Record<CrowdLevel, { from: number; to: number; text: string }>;
}

/** "SEPI <40%, SEDANG 40–75%, RAMAI >75%" */
export function formatThresholdSummary(t: Pick<CrowdThresholds, "quietBelow" | "busyAbove">) {
  const r = crowdRanges(t);
  return CROWD_LEVELS.map((level) => `${level} ${r[level].text}`).join(", ");
}

/** Tingkat keramaian untuk persentase okupansi tertentu. */
export function crowdLevelFor(percent: number, t: Pick<CrowdThresholds, "quietBelow" | "busyAbove">): CrowdLevel {
  if (percent < t.quietBelow) return "SEPI";
  if (percent > t.busyAbove) return "RAMAI";
  return "SEDANG";
}
