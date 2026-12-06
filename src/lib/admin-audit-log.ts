/**
 * Logika murni Riwayat Perubahan (Audit Log): parameter URL, preset & validasi
 * rentang waktu, serta label entitas/aksi. Tanpa React / sumber data.
 *
 *   ?rentang=kustom&dari=2026-10-01&sampai=2026-10-15&entitas=destinasi&aksi=ubah
 *   &pelaku=sinta&target=dst-018&halaman=2&log=log-0284
 *
 * Catatan audit HANYA-BACA: modul ini tidak memuat apa pun untuk mengubah catatan.
 */
import type {
  AuditActionType,
  AuditDateRange,
  AuditEntityType,
  AuditLogQuery,
  AuditRangePreset,
} from "@/types/admin";

/* ---------- URL ---------- */

export const AUDIT_PARAMS = {
  range: "rentang",
  from: "dari",
  to: "sampai",
  entity: "entitas",
  action: "aksi",
  actor: "pelaku",
  target: "target",
  page: "halaman",
  /** Buka panel rincian catatan */
  log: "log",
  simulate: "simulate",
} as const;

/** Desain: "Menampilkan 1–6 dari 286 data · Halaman 1 dari 48" */
export const AUDIT_PAGE_SIZE = 6;
export const AUDIT_ACTOR_MAX_LENGTH = 100;
/** Rentang kustom maksimal (hari, inklusif) */
export const AUDIT_MAX_RANGE_DAYS = 366;

/* ---------- Entitas & aksi ---------- */

export const AUDIT_ENTITY_ORDER: AuditEntityType[] = ["DESTINATION", "ACCOUNT", "BUSINESS", "MASTER_DATA"];
export const AUDIT_ACTION_ORDER: AuditActionType[] = ["CREATE", "UPDATE", "VERIFY", "ASSIGN"];

export const AUDIT_ENTITY_LABELS: Record<AuditEntityType, string> = {
  DESTINATION: "Destinasi",
  ACCOUNT: "Akun",
  BUSINESS: "Usaha",
  MASTER_DATA: "Data dasar",
};

export const AUDIT_ACTION_LABELS: Record<AuditActionType, string> = {
  CREATE: "Tambah",
  UPDATE: "Ubah",
  VERIFY: "Verifikasi",
  ASSIGN: "Penugasan",
};

const ENTITY_SLUGS: Record<AuditEntityType, string> = {
  DESTINATION: "destinasi",
  ACCOUNT: "akun",
  BUSINESS: "usaha",
  MASTER_DATA: "data-dasar",
};

const ACTION_SLUGS: Record<AuditActionType, string> = {
  CREATE: "tambah",
  UPDATE: "ubah",
  VERIFY: "verifikasi",
  ASSIGN: "penugasan",
};

/* ---------- Rentang waktu ---------- */

export const AUDIT_RANGE_PRESETS: { id: AuditRangePreset; slug: string; label: string }[] = [
  { id: "today", slug: "hari-ini", label: "Hari ini" },
  { id: "7d", slug: "7-hari", label: "7 hari terakhir" },
  { id: "30d", slug: "30-hari", label: "30 hari terakhir" },
  { id: "month", slug: "bulan-ini", label: "Bulan ini" },
  { id: "all", slug: "semua", label: "Semua waktu" },
  { id: "custom", slug: "kustom", label: "Pilih tanggal" },
];

export const DEFAULT_AUDIT_PRESET: AuditRangePreset = "7d";
export const DEFAULT_AUDIT_RANGE: AuditDateRange = { preset: DEFAULT_AUDIT_PRESET };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "YYYY-MM-DD" yang benar-benar ada di kalender */
export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

const toUtc = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export function addDays(date: string, days: number) {
  return new Date(toUtc(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Jumlah hari inklusif: 20–26 Okt = 7 */
export const rangeLengthDays = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / 86_400_000) + 1;

/**
 * Ubah preset ke tanggal dari/sampai berdasarkan "hari ini" sumber data.
 * "all" mengembalikan from/to kosong (sumber data mengisinya dengan catatan terlama/terbaru).
 */
export function resolveAuditRange(range: AuditDateRange, today: string): { from?: string; to?: string } {
  switch (range.preset) {
    case "today":
      return { from: today, to: today };
    case "7d":
      return { from: addDays(today, -6), to: today };
    case "30d":
      return { from: addDays(today, -29), to: today };
    case "month":
      return { from: `${today.slice(0, 8)}01`, to: today };
    case "all":
      return {};
    case "custom":
      return { from: range.from, to: range.to };
  }
}

/** Pesan error rentang kustom (undefined = valid). Dipakai klien dan service. */
export function validateCustomRange(from: string, to: string, today?: string): string | undefined {
  if (!from || !to) return "Isi tanggal mulai dan tanggal selesai.";
  if (!isIsoDate(from) || !isIsoDate(to)) return "Format tanggal tidak valid.";
  if (from > to) return "Tanggal mulai harus sebelum atau sama dengan tanggal selesai.";
  if (today && to > today) return "Tanggal selesai tidak boleh melewati hari ini.";
  if (rangeLengthDays(from, to) > AUDIT_MAX_RANGE_DAYS) return `Rentang maksimal ${AUDIT_MAX_RANGE_DAYS} hari.`;
  return undefined;
}

export const isSameRange = (a: AuditDateRange, b: AuditDateRange) =>
  a.preset === b.preset && (a.preset !== "custom" || (a.from === b.from && a.to === b.to));

/* ---------- State halaman ---------- */

export interface AuditPageState {
  query: Required<Pick<AuditLogQuery, "range" | "entity" | "action" | "page" | "pageSize">> &
    Pick<AuditLogQuery, "actor" | "targetId">;
  /** id catatan yang dibuka di panel rincian */
  logId?: string;
  /** Rentang kustom di URL tidak valid → kembali ke bawaan */
  rangeInvalid?: boolean;
  simulate?: string;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parseRange(params: RawParams): { range: AuditDateRange; invalid: boolean } {
  const slug = first(params[AUDIT_PARAMS.range])?.toLowerCase();
  const from = first(params[AUDIT_PARAMS.from]);
  const to = first(params[AUDIT_PARAMS.to]);
  // dari/sampai tanpa ?rentang= tetap dianggap kustom
  const preset = AUDIT_RANGE_PRESETS.find((p) => p.slug === slug)?.id ?? (from || to ? "custom" : DEFAULT_AUDIT_PRESET);

  if (preset !== "custom") return { range: { preset }, invalid: Boolean(slug) && !AUDIT_RANGE_PRESETS.some((p) => p.slug === slug) };
  if (validateCustomRange(from ?? "", to ?? "")) return { range: DEFAULT_AUDIT_RANGE, invalid: true };
  return { range: { preset, from, to }, invalid: false };
}

export function parseAuditParams(params: RawParams): AuditPageState {
  const page = Number.parseInt(first(params[AUDIT_PARAMS.page]) ?? "", 10);
  const entitySlug = first(params[AUDIT_PARAMS.entity])?.toLowerCase();
  const actionSlug = first(params[AUDIT_PARAMS.action])?.toLowerCase();
  const id = (key: string) => first(params[key])?.trim().slice(0, 64) || undefined;
  const { range, invalid } = parseRange(params);

  return {
    query: {
      range,
      entity: AUDIT_ENTITY_ORDER.find((e) => ENTITY_SLUGS[e] === entitySlug) ?? "ALL",
      action: AUDIT_ACTION_ORDER.find((a) => ACTION_SLUGS[a] === actionSlug) ?? "ALL",
      actor: first(params[AUDIT_PARAMS.actor])?.trim().slice(0, AUDIT_ACTOR_MAX_LENGTH) || undefined,
      targetId: id(AUDIT_PARAMS.target),
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: AUDIT_PAGE_SIZE,
    },
    logId: id(AUDIT_PARAMS.log),
    rangeInvalid: invalid || undefined,
    simulate: first(params[AUDIT_PARAMS.simulate]) || undefined,
  };
}

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildAuditSearch(state: { query: AuditLogQuery; logId?: string; simulate?: string }) {
  const { query } = state;
  const sp = new URLSearchParams();
  const range = query.range ?? DEFAULT_AUDIT_RANGE;
  if (range.preset !== DEFAULT_AUDIT_PRESET) {
    sp.set(AUDIT_PARAMS.range, AUDIT_RANGE_PRESETS.find((p) => p.id === range.preset)!.slug);
  }
  if (range.preset === "custom" && range.from && range.to) {
    sp.set(AUDIT_PARAMS.from, range.from);
    sp.set(AUDIT_PARAMS.to, range.to);
  }
  if (query.entity && query.entity !== "ALL") sp.set(AUDIT_PARAMS.entity, ENTITY_SLUGS[query.entity]);
  if (query.action && query.action !== "ALL") sp.set(AUDIT_PARAMS.action, ACTION_SLUGS[query.action]);
  if (query.actor) sp.set(AUDIT_PARAMS.actor, query.actor);
  if (query.targetId) sp.set(AUDIT_PARAMS.target, query.targetId);
  if (query.page && query.page > 1) sp.set(AUDIT_PARAMS.page, String(query.page));
  if (state.logId) sp.set(AUDIT_PARAMS.log, state.logId);
  if (state.simulate) sp.set(AUDIT_PARAMS.simulate, state.simulate);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Tautan "Riwayat perubahan" dari modul lain, mis. panel destinasi:
 * auditHistoryHref("/admin/riwayat", "DESTINATION", "dst-018")
 * → /admin/riwayat?rentang=semua&entitas=destinasi&target=dst-018
 */
export const auditHistoryHref = (base: string, entity: AuditEntityType, targetId: string) =>
  `${base}${buildAuditSearch({ query: { range: { preset: "all" }, entity, targetId } })}`;

/** Ada filter selain rentang bawaan & halaman */
export const hasAuditFilters = (q: AuditLogQuery) =>
  Boolean(
    (q.range && !isSameRange(q.range, DEFAULT_AUDIT_RANGE)) ||
      (q.entity && q.entity !== "ALL") ||
      (q.action && q.action !== "ALL") ||
      q.actor ||
      q.targetId
  );

export const isAuditLogId = (id: unknown): id is string => typeof id === "string" && /^log-[a-z0-9-]{1,40}$/.test(id);
