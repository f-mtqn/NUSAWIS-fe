/**
 * Logika murni area Pengelola Wisata: parameter URL, keramaian, dan validasi
 * form. Tanpa React / sumber data — dipakai klien, server page, dan Server Action.
 */
import type { BusinessStatusFilter, CrowdLevel } from "@/types/admin";
import type {
  CrowdRule,
  CrowdSnapshot,
  DestinationInfoErrors,
  DestinationInfoInput,
  VisitorEntryInput,
  VisitorEntryType,
} from "@/types/pengelola";

/* ---------- Parameter URL ---------- */

export const DESTINATION_PARAM = "destinasi";
export const SIMULATE_PARAM = "simulate";
export const PAGE_PARAM = "halaman";
export const VISITOR_LOG_PAGE_SIZE = 4;

export const PENGELOLA_SIMULATIONS = ["loading", "empty", "error"] as const;
export type PengelolaSimulation = (typeof PENGELOLA_SIMULATIONS)[number];
export type PengelolaMockSimulation = "slow" | "empty" | "error";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
/** ?simulate=loading|empty|error ; nilai lain diabaikan. */
export function parsePengelolaSimulation(value?: string | string[]): PengelolaSimulation | undefined {
  const raw = first(value);
  return PENGELOLA_SIMULATIONS.find((simulation) => simulation === raw);
}

/** "loading" adalah alias "slow" agar Suspense menampilkan skeleton. */
export function toMockSimulation(simulation?: PengelolaSimulation): PengelolaMockSimulation | undefined {
  if (!simulation) return undefined;
  return simulation === "loading" ? "slow" : simulation;
}

export function parseDestinationParam(value?: string | string[]): string | undefined {
  const raw = first(value)?.trim();
  if (!raw || raw.length > 64) return undefined;
  return /^[A-Za-z0-9_-]+$/.test(raw) ? raw : undefined;
}

export function parsePageParam(value?: string | string[]): number {
  const page = Number.parseInt(first(value) ?? "", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

/** Query string area pengelola; nilai bawaan tidak ditulis. */
export function pengelolaSearch({
  destinationId,
  page,
  simulate,
}: {
  destinationId?: string;
  page?: number;
  simulate?: string;
}) {
  const params = new URLSearchParams();
  if (destinationId) params.set(DESTINATION_PARAM, destinationId);
  if (page && page > 1) params.set(PAGE_PARAM, String(page));
  if (simulate) params.set(SIMULATE_PARAM, simulate);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const pengelolaHref = (
  path: string,
  options: { destinationId?: string; page?: number; simulate?: string } = {}
) => `${path}${pengelolaSearch(options)}`;

/** ?status=pending|approved|rejected → filter; nilai lain = ALL. */
export function parseBusinessStatus(value?: string | string[]): BusinessStatusFilter {
  const raw = first(value)?.toLowerCase();
  if (raw === "pending") return "PENDING";
  if (raw === "approved") return "APPROVED";
  if (raw === "rejected") return "REJECTED";
  return "ALL";
}

/* ---------- Keramaian ---------- */

export const DEFAULT_CROWD_RULE: CrowdRule = { quietBelow: 40, busyAbove: 75 };

/** 120 / 200 → 60 */
export const crowdPercent = (current: number, capacity: number) =>
  capacity > 0 ? Math.round((Math.max(0, current) / capacity) * 100) : 0;

/** SEPI < quietBelow ; SEDANG sampai busyAbove (termasuk batas) ; RAMAI di atasnya. */
export function crowdLevelOf(percent: number, rule: CrowdRule = DEFAULT_CROWD_RULE): CrowdLevel {
  if (percent < rule.quietBelow) return "SEPI";
  if (percent > rule.busyAbove) return "RAMAI";
  return "SEDANG";
}

export function crowdSnapshot(input: {
  current: number;
  capacity: number;
  rule?: CrowdRule;
  updatedAt: string;
}): CrowdSnapshot {
  const current = Math.max(0, Math.min(input.current, input.capacity));
  const percent = crowdPercent(current, input.capacity);
  return {
    current,
    capacity: input.capacity,
    percent,
    level: crowdLevelOf(percent, input.rule),
    available: Math.max(0, input.capacity - current),
    updatedAt: input.updatedAt,
  };
}

/** Teks legenda, mis. "40–75% (termasuk batas)". */
export function crowdLegend(rule: CrowdRule = DEFAULT_CROWD_RULE): { level: CrowdLevel; range: string }[] {
  return [
    { level: "SEPI", range: `<${rule.quietBelow}%` },
    { level: "SEDANG", range: `${rule.quietBelow}–${rule.busyAbove}% (termasuk batas)` },
    { level: "RAMAI", range: `>${rule.busyAbove}%` },
  ];
}

/* ---------- Input pengunjung ---------- */

/** Pesan error (string) atau null bila valid. */
export function validateVisitorCount({
  type,
  count,
  inside,
}: {
  type: VisitorEntryType;
  count: number;
  inside: number;
}): string | null {
  if (!Number.isInteger(count) || count < 1) return "Jumlah harus bilangan bulat, minimal 1 pengunjung.";
  if (count > 10_000) return "Jumlah maksimal 10.000 pengunjung per pencatatan.";
  if (type === "KELUAR" && count > inside) {
    return `Jumlah keluar melebihi pengunjung saat ini (${inside} orang).`;
  }
  return null;
}

export function coerceVisitorEntryInput(
  value: unknown
): { ok: true; input: VisitorEntryInput } | { ok: false; message: string } {
  if (!value || typeof value !== "object") return { ok: false, message: "Data pencatatan tidak valid." };
  const record = value as Record<string, unknown>;
  const destinationId = typeof record.destinationId === "string" ? record.destinationId.trim().slice(0, 64) : "";
  const type = record.type === "MASUK" || record.type === "KELUAR" ? record.type : undefined;
  const count = typeof record.count === "number" ? record.count : Number(record.count);

  if (!/^[A-Za-z0-9_-]+$/.test(destinationId)) return { ok: false, message: "Destinasi tidak valid." };
  if (!type) return { ok: false, message: "Tipe pencatatan tidak dikenal." };
  if (!Number.isFinite(count)) return { ok: false, message: "Jumlah pengunjung tidak valid." };
  return { ok: true, input: { destinationId, type, count: Math.trunc(count) } };
}

/* ---------- Update info wisata ---------- */

const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function validateDestinationInfoInput(input: DestinationInfoInput): DestinationInfoErrors {
  const errors: DestinationInfoErrors = {};

  if (!input.description.trim()) errors.description = "Deskripsi wajib diisi.";
  else if (input.description.length > 1_000) errors.description = "Deskripsi maksimal 1.000 karakter.";

  if (!input.operatingDays.trim()) errors.operatingDays = "Hari operasional wajib diisi.";

  if (!isTime(input.hours.open)) errors.open = "Jam buka wajib diisi (format HH:mm).";
  if (!isTime(input.hours.close)) errors.close = "Jam tutup wajib diisi (format HH:mm).";
  if (!errors.open && !errors.close && input.hours.close <= input.hours.open) {
    errors.close = "Jam tutup harus setelah jam buka.";
  }

  if (!input.contact.trim()) errors.contact = "Kontak wajib diisi.";
  else if (input.contact.length > 40) errors.contact = "Kontak maksimal 40 karakter.";

  if (!Number.isInteger(input.price.min) || input.price.min < 0) {
    errors.priceMin = "Harga minimum harus bilangan bulat ≥ 0.";
  }
  if (!Number.isInteger(input.price.max) || input.price.max < 0) {
    errors.priceMax = "Harga maksimum harus bilangan bulat ≥ 0.";
  }
  if (!errors.priceMin && !errors.priceMax && input.price.min > input.price.max) {
    errors.priceMax = "Harga maksimum tidak boleh kurang dari harga minimum.";
  }

  return errors;
}

export const hasInfoErrors = (errors: DestinationInfoErrors) => Object.keys(errors).length > 0;

export function coerceDestinationInfoInput(
  value: unknown
): { ok: true; input: DestinationInfoInput } | { ok: false; errors: DestinationInfoErrors; message: string } {
  const invalid = (message: string) => ({ ok: false as const, errors: {}, message });

  if (!value || typeof value !== "object") return invalid("Data informasi destinasi tidak valid.");
  const record = value as Record<string, unknown>;
  const text = (field: unknown, max: number) => (typeof field === "string" ? field.trim().slice(0, max) : "");
  const number = (field: unknown) =>
    typeof field === "number" ? field : typeof field === "string" && field.trim() !== "" ? Number(field) : Number.NaN;

  const destinationId = text(record.destinationId, 64);
  if (!/^[A-Za-z0-9_-]+$/.test(destinationId)) return invalid("Destinasi tidak valid.");

  const hours = record.hours && typeof record.hours === "object" ? (record.hours as Record<string, unknown>) : {};
  const price = record.price && typeof record.price === "object" ? (record.price as Record<string, unknown>) : {};
  const facilityIds = Array.isArray(record.facilityIds)
    ? [...new Set(record.facilityIds.filter((id): id is string => typeof id === "string" && id.length <= 64))]
    : [];

  return {
    ok: true,
    input: {
      destinationId,
      description: text(record.description, 1_000),
      operatingDays: text(record.operatingDays, 120),
      hours: { open: text(hours.open, 5), close: text(hours.close, 5) },
      contact: text(record.contact, 40),
      price: { min: number(price.min), max: number(price.max) },
      facilityIds,
    },
  };
}
