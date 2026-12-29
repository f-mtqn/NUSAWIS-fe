/**
 * Logika murni Kelola Kategori & Data Dasar: parameter URL, validasi
 * (dipakai klien DAN Server Action), serta helper ambang keramaian.
 * Tidak bergantung pada React maupun sumber data.
 */
import type {
  CrowdLevel,
  CrowdThresholds,
  CrowdThresholdsInput,
  MasterDataFieldErrors,
  MasterDataTab,
  MasterNameInput,
} from "@/types/admin";

/* ---------- URL ---------- */

export const MASTER_DATA_PARAMS = { tab: "tab", search: "q", page: "halaman" } as const;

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
  };
}

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildMasterDataSearch(state: Partial<MasterDataPageState>) {
  const sp = new URLSearchParams();
  if (state.tab && state.tab !== DEFAULT_MASTER_DATA_TAB) sp.set(MASTER_DATA_PARAMS.tab, state.tab);
  const search = state.search?.trim();
  if (search) sp.set(MASTER_DATA_PARAMS.search, search);
  if (state.page && state.page > 1) sp.set(MASTER_DATA_PARAMS.page, String(state.page));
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

/** Sama dengan batas backend (CategoryIn / NameIn). */
export const MASTER_LIMITS = {
  categoryName: { min: 2, max: 50 },
  districtName: { min: 2, max: 80 },
  facilityName: { min: 2, max: 50 },
} as const;

const trim = (value: string) => value.replace(/\s+/g, " ").trim();

/** Nama data dasar: panjang sesuai backend, tanpa < >, dan belum dipakai. `label` mis. "Nama kecamatan". */
export function validateNameInput(
  input: MasterNameInput,
  context: { label: string; limits: { min: number; max: number }; otherNames: string[] }
): MasterDataFieldErrors {
  const name = trim(input.name);
  const { label, limits, otherNames } = context;
  if (!name) return { name: `${label} wajib diisi.` };
  if (name.length < limits.min || name.length > limits.max) return { name: `${label} ${limits.min}–${limits.max} karakter.` };
  if (/[<>]/.test(name)) return { name: `${label} tidak boleh memuat tanda < atau >.` };
  if (otherNames.some((n) => normalizeText(n) === normalizeText(name))) return { name: `${label} sudah dipakai.` };
  return {};
}

export function validateThresholdsInput(input: CrowdThresholdsInput): MasterDataFieldErrors {
  const errors: MasterDataFieldErrors = {};
  const { quietBelow, busyAbove } = input;
  const check = (value: number, max: number) =>
    !Number.isInteger(value) ? "Isi dengan bilangan bulat." : value < 1 || value > max ? `Isi antara 1 dan ${max}.` : undefined;

  // Batas backend: 0 < sedang < 1, 0 < ramai ≤ 2, ramai > sedang (rasio terhadap kapasitas)
  const quietError = check(quietBelow, 99);
  const busyError = check(busyAbove, 200);
  if (quietError) errors.quietBelow = quietError;
  if (busyError) errors.busyAbove = busyError;
  if (!quietError && !busyError && busyAbove <= quietBelow) {
    errors.busyAbove = `Batas RAMAI harus di atas batas SEPI (${quietBelow}%).`;
  }
  return errors;
}

/* ---------- Sanitasi input Server Action (unknown → tipe) ---------- */

/** "40" → 40; "4.5", "", "abc" → NaN (tanpa membuang karakter diam-diam) */
export const parseWholePercent = (value: string) => (/^\d{1,3}$/.test(value.trim()) ? Number(value.trim()) : Number.NaN);
const int = (value: unknown) =>
  typeof value === "number" ? value : typeof value === "string" ? parseWholePercent(value) : Number.NaN;
const obj = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

export function coerceNameInput(raw: unknown): MasterNameInput {
  const { name } = obj(raw);
  return { name: typeof name === "string" ? trim(name.slice(0, 200)) : "" };
}

export function coerceThresholdsInput(raw: unknown): CrowdThresholdsInput {
  const r = obj(raw);
  return { quietBelow: int(r.quietBelow), busyAbove: int(r.busyAbove) };
}

/** id data dasar di backend berupa bilangan bulat */
export const isValidId = (id: unknown): id is string => typeof id === "string" && /^\d{1,9}$/.test(id);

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
