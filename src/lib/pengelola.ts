/**
 * Logika murni area Pengelola Wisata: parameter URL, keramaian, dan validasi
 * form. Tanpa React / sumber data — dipakai klien, server page, dan Server Action.
 */
import { LIMITS } from "@/lib/admin-destination-form";
import { isPhone } from "@/lib/phone";
import type { BusinessStatusFilter, CrowdLevel } from "@/types/admin";
import type {
  CrowdRule,
  DestinationInfoErrors,
  DestinationInfoInput,
  VisitorEntryInput,
  VisitorEntryType,
} from "@/types/pengelola";
import { isUuid } from "@/utils/uuid";

/* ---------- Parameter URL ---------- */

export const DESTINATION_PARAM = "destinasi";
export const PAGE_PARAM = "halaman";
export const VISITOR_LOG_PAGE_SIZE = 4;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseDestinationParam(value?: string | string[]): string | undefined {
  const raw = first(value)?.trim();
  return isUuid(raw) ? raw : undefined;
}

export function parsePageParam(value?: string | string[]): number {
  const page = Number.parseInt(first(value) ?? "", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

/** Query string area pengelola; nilai bawaan tidak ditulis. */
export function pengelolaSearch({ destinationId, page }: { destinationId?: string; page?: number }) {
  const params = new URLSearchParams();
  if (destinationId) params.set(DESTINATION_PARAM, destinationId);
  if (page && page > 1) params.set(PAGE_PARAM, String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const pengelolaHref = (path: string, options: { destinationId?: string; page?: number } = {}) =>
  `${path}${pengelolaSearch(options)}`;

/** ?status=pending|approved|rejected → filter; nilai lain = ALL. */
export function parseBusinessStatus(value?: string | string[]): BusinessStatusFilter {
  const raw = first(value)?.toLowerCase();
  if (raw === "pending") return "PENDING";
  if (raw === "approved") return "APPROVED";
  if (raw === "rejected") return "REJECTED";
  return "ALL";
}

/* ---------- Keramaian ---------- */

/** Teks legenda, mis. "40–75% (termasuk batas)". */
export function crowdLegend(rule: CrowdRule): { level: CrowdLevel; range: string }[] {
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
  const { destinationId } = record;
  const type = record.type === "MASUK" || record.type === "KELUAR" ? record.type : undefined;
  const count = typeof record.count === "number" ? record.count : Number(record.count);

  if (!isUuid(destinationId)) return { ok: false, message: "Destinasi tidak valid." };
  if (!type) return { ok: false, message: "Tipe pencatatan tidak dikenal." };
  if (!Number.isFinite(count)) return { ok: false, message: "Jumlah pengunjung tidak valid." };
  return { ok: true, input: { destinationId, type, count: Math.trunc(count) } };
}

/* ---------- Update info wisata ---------- */

const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** Batas sama dengan backend (DestinationUpdate); semua isian boleh dikosongkan. */
export function validateDestinationInfoInput(input: DestinationInfoInput): DestinationInfoErrors {
  const errors: DestinationInfoErrors = {};

  if (input.description.length > LIMITS.description) {
    errors.description = `Deskripsi maksimal ${LIMITS.description.toLocaleString("id-ID")} karakter.`;
  }

  if (input.operatingDays.length > 0) {
    if (!isTime(input.hours.open)) errors.open = "Jam buka wajib diisi (format HH:mm).";
    if (!isTime(input.hours.close)) errors.close = "Jam tutup wajib diisi (format HH:mm).";
    if (!errors.open && !errors.close && input.hours.close <= input.hours.open) {
      errors.close = "Jam tutup harus setelah jam buka.";
    }
  }

  if (input.contact && !isPhone(input.contact)) {
    errors.contact = "Kontak harus nomor telepon 7–30 karakter (angka, boleh diawali +, spasi, atau -).";
  }

  const { min, max } = input.price;
  const invalid = (n: number | null) => n !== null && (!Number.isInteger(n) || n < 0 || n > LIMITS.price);
  if (invalid(min)) errors.priceMin = "Harga minimum tidak valid.";
  if (invalid(max)) errors.priceMax = "Harga maksimum tidak valid.";
  if (!errors.priceMin && !errors.priceMax && min !== null && max !== null && min > max) {
    errors.priceMax = "Harga maksimum tidak boleh kurang dari harga minimum.";
  }

  if (input.facilityIds.length > LIMITS.facilities) errors.facilities = `Pilih maksimal ${LIMITS.facilities} fasilitas.`;

  return errors;
}

export const hasInfoErrors = (errors: DestinationInfoErrors) => Object.keys(errors).length > 0;

export function coerceDestinationInfoInput(
  value: unknown
): { ok: true; input: DestinationInfoInput } | { ok: false; errors: DestinationInfoErrors; message: string } {
  const invalid = (message: string) => ({ ok: false as const, errors: {}, message });

  if (!value || typeof value !== "object") return invalid("Data informasi destinasi tidak valid.");
  const record = value as Record<string, unknown>;
  const text = (field: unknown) => (typeof field === "string" ? field.trim() : "");
  const price = (field: unknown) => (field === null || field === undefined ? null : typeof field === "number" ? field : Number.NaN);
  const list = (field: unknown) => (Array.isArray(field) ? [...new Set(field)] : []);

  if (!isUuid(record.destinationId)) return invalid("Destinasi tidak valid.");

  const hours = record.hours && typeof record.hours === "object" ? (record.hours as Record<string, unknown>) : {};
  const prices = record.price && typeof record.price === "object" ? (record.price as Record<string, unknown>) : {};

  return {
    ok: true,
    input: {
      destinationId: record.destinationId,
      description: text(record.description),
      operatingDays: list(record.operatingDays).filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6),
      hours: { open: text(hours.open), close: text(hours.close) },
      contact: text(record.contact),
      price: { min: price(prices.min), max: price(prices.max) },
      facilityIds: list(record.facilityIds).filter((id): id is string => typeof id === "string" && id.length <= 50),
    },
  };
}
