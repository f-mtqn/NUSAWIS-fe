/**
 * Logika murni itinerary (dipakai server, Server Action, dan klien):
 * tanggal, jam, perhitungan budget, validasi jadwal, dan sanitasi input.
 * Tidak bergantung pada React atau sumber data.
 */
import type {
  Itinerary,
  ItineraryCreateInput,
  ItineraryDay,
  ItineraryGenerateInput,
  ItineraryPace,
  ItineraryRegenerateInput,
  ItineraryListItem,
  ItinerarySaveInput,
  ItineraryStop,
  ItinerarySummary,
  PublicDestination,
} from "@/types/public";
import { formatRupiah } from "@/lib/public-routes";
import { formatDateLong } from "@/utils/format";

export const ITINERARY_MAX_DAYS = 14;
export const ITINERARY_MAX_STOPS_PER_DAY = 30;
export const ITINERARY_MAX_PARTICIPANTS = 50;
export const ITINERARY_MAX_TITLE_LENGTH = 80;
export const ITINERARY_MAX_BUDGET = 1_000_000_000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

/* ---------- Tanggal & jam ---------- */

export function isValidDateString(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isValidTimeString(value: unknown): value is string {
  return typeof value === "string" && TIME_RE.test(value);
}

/** Jumlah hari inklusif (tanpa batas) untuk validasi rentang. */
export function dateRangeLength(startDate: string, endDate: string) {
  if (!isValidDateString(startDate) || !isValidDateString(endDate) || endDate < startDate) return 0;
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

/** Daftar tanggal inklusif ("YYYY-MM-DD") dari start sampai end (maksimal 14 hari). */
export function buildDateRange(startDate: string, endDate: string): string[] {
  const length = dateRangeLength(startDate, endDate);
  if (length === 0) return [];
  const dates: string[] = [];
  const cursor = new Date(`${startDate}T00:00:00Z`);
  for (let i = 0; i < Math.min(length, ITINERARY_MAX_DAYS); i++) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function countDays(startDate: string, endDate: string) {
  return Math.min(dateRangeLength(startDate, endDate), ITINERARY_MAX_DAYS);
}

function dateParts(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return { year, month, day };
}

/** 7–8 November 2026 · 14 November 2026 · 30 Oktober – 2 November 2026 */
export function formatItineraryDateRange(startDate: string, endDate: string) {
  if (!isValidDateString(startDate) || !isValidDateString(endDate)) return "";
  if (startDate === endDate) return formatDateLong(startDate);

  const start = dateParts(startDate);
  const end = dateParts(endDate);
  if (start.year === end.year && start.month === end.month) {
    return `${start.day}–${end.day} ${MONTHS[start.month - 1]} ${start.year}`;
  }
  return `${formatDateLong(startDate)} – ${formatDateLong(endDate)}`;
}

/** 7 November 2026 */
export function formatItineraryDate(date: string) {
  return isValidDateString(date) ? formatDateLong(date) : "";
}

/** 7 November */
export function formatItineraryDayMonth(date: string) {
  if (!isValidDateString(date)) return "";
  const { month, day } = dateParts(date);
  return `${day} ${MONTHS[month - 1]}`;
}

/** "09:00" → "09.00" */
export function formatTimeLabel(time: string) {
  return time.replace(":", ".");
}

/** "08:00"–"17:00" → "08.00–17.00" */
export function formatOpeningHours(hours: { open: string; close: string }) {
  return `${formatTimeLabel(hours.open)}–${formatTimeLabel(hours.close)}`;
}

export function parseTimeToMinutes(time: string): number | null {
  if (!isValidTimeString(time)) return null;
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

/** Default jam kunjungan: setelah stop terakhir, minimal jam buka, maksimal jam tutup. */
export function defaultStopTimes(
  option: { openingHours: { open: string; close: string } },
  day: ItineraryDay
): { startTime: string; endTime: string } {
  const open = parseTimeToMinutes(option.openingHours.open) ?? 8 * 60;
  const close = parseTimeToMinutes(option.openingHours.close) ?? 17 * 60;
  const last = day.stops[day.stops.length - 1];
  const lastEnd = last ? parseTimeToMinutes(last.endTime) : null;

  let start = Math.max(open, lastEnd ?? open);
  if (close > open && start >= close) start = open;
  let end = start + 60;
  if (close > open) end = Math.min(close, end);
  if (end <= start) end = Math.min(23 * 60 + 59, start + 30);

  return { startTime: minutesToTime(start), endTime: minutesToTime(end) };
}

/** Bangun ulang hari sesuai rentang tanggal; stop pada tanggal yang sama dipertahankan. */
export function buildItineraryDays(startDate: string, endDate: string, previous: ItineraryDay[] = []): ItineraryDay[] {
  const byDate = new Map(previous.map((day) => [day.date, day.stops]));
  return buildDateRange(startDate, endDate).map((date) => ({
    date,
    stops: byDate.get(date) ?? [],
  }));
}

/** Tanggal/hari yang akan hilang bila rentang berubah, beserta jumlah stop-nya. */
export function droppedDays(startDate: string, endDate: string, previous: ItineraryDay[]) {
  const kept = new Set(buildDateRange(startDate, endDate));
  return previous.filter((day) => !kept.has(day.date) && day.stops.length > 0);
}

/* ---------- Perhitungan budget ---------- */

export function summarizeItinerary(
  itinerary: Pick<Itinerary, "participants" | "budget" | "days">
): ItinerarySummary {
  const participants = Math.max(1, itinerary.participants);
  const days = itinerary.days.map((day, index) => {
    const perPerson = day.stops.reduce((sum, stop) => sum + Math.max(0, stop.costPerPerson), 0);
    return {
      date: day.date,
      dayNumber: index + 1,
      stopCount: day.stops.length,
      perPerson,
      total: perPerson * participants,
    };
  });

  const perPersonTotal = days.reduce((sum, day) => sum + day.perPerson, 0);
  const total = perPersonTotal * participants;
  const budget = Math.max(0, itinerary.budget);
  const difference = budget - total;
  const percentUsed = budget > 0 ? Math.round((total / budget) * 100) : total > 0 ? 100 : 0;
  const stopCount = days.reduce((sum, day) => sum + day.stopCount, 0);

  return {
    dayCount: days.length,
    stopCount,
    perPersonTotal,
    total,
    budget,
    status: total > budget ? "OVER" : "OK",
    percentUsed,
    difference,
    isDraft: stopCount === 0,
    days,
  };
}

export function withItinerarySummary(itinerary: Itinerary): ItineraryListItem {
  return { ...itinerary, summary: summarizeItinerary(itinerary) };
}

/** 3 orang · 2 hari · 4 destinasi */
export function formatItineraryMeta(itinerary: Pick<Itinerary, "participants" | "days">) {
  const dayCount = itinerary.days.length;
  const stopCount = itinerary.days.reduce((sum, day) => sum + day.stops.length, 0);
  return `${itinerary.participants} orang · ${dayCount} hari · ${
    stopCount > 0 ? `${stopCount} destinasi` : "Belum ada destinasi"
  }`;
}

/** 80% terpakai · Sisa Rp90.000 */
export function formatBudgetNote(summary: ItinerarySummary) {
  if (summary.isDraft) return "Draf · Budget belum digunakan";
  if (summary.difference < 0) {
    return `${summary.percentUsed}% terpakai · Melebihi ${formatRupiah(Math.abs(summary.difference))}`;
  }
  return `${summary.percentUsed}% terpakai · Sisa ${formatRupiah(summary.difference)}`;
}

/** Rp25.000 + Rp35.000 = Rp60.000/orang */
export function formatDayCostFormula(day: ItineraryDay, summary?: ItinerarySummary) {
  const daySummary = summary?.days.find((item) => item.date === day.date);
  const perPerson = daySummary?.perPerson ?? day.stops.reduce((sum, stop) => sum + stop.costPerPerson, 0);
  if (day.stops.length === 0) return "Belum ada destinasi";
  const costs = day.stops.map((stop) => formatRupiah(stop.costPerPerson)).join(" + ");
  return `${costs} = ${formatRupiah(perPerson)}/orang`;
}

/** Rp120.000 × 3 = Rp360.000 */
export function formatMultiplierFormula(participants: number, perPerson: number, total: number) {
  return `${formatRupiah(perPerson)} × ${participants} = ${formatRupiah(total)}`;
}

/** Rp60.000 + Rp60.000 = Rp120.000 */
export function formatPerPersonTotalFormula(summary: ItinerarySummary) {
  if (summary.days.length === 0) return formatRupiah(0);
  return `${summary.days.map((day) => formatRupiah(day.perPerson)).join(" + ")} = ${formatRupiah(
    summary.perPersonTotal
  )}`;
}

/* ---------- Validasi jadwal ---------- */

export interface ItineraryScheduleConflict {
  type: "overlap" | "invalid";
  first: ItineraryStop;
  second?: ItineraryStop;
}

/** Tabrakan antarstop dalam satu hari; jadwal tidak memblokir penyimpanan. */
export function findScheduleConflicts(day: ItineraryDay): ItineraryScheduleConflict[] {
  const conflicts: ItineraryScheduleConflict[] = [];
  const timed = day.stops.flatMap((stop) => {
    const start = parseTimeToMinutes(stop.startTime);
    const end = parseTimeToMinutes(stop.endTime);
    if (start === null || end === null || end <= start) {
      conflicts.push({ type: "invalid", first: stop });
      return [];
    }
    return [{ stop, start, end }];
  });

  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length; j++) {
      const a = timed[i];
      const b = timed[j];
      if (a.start < b.end && b.start < a.end) {
        conflicts.push({ type: "overlap", first: a.stop, second: b.stop });
      }
    }
  }

  return conflicts;
}

export interface ItineraryCrowdWarning {
  dayNumber: number;
  date: string;
  stop: ItineraryStop;
}

export function findCrowdWarnings(days: ItineraryDay[]): ItineraryCrowdWarning[] {
  return days.flatMap((day, index) =>
    day.stops
      .filter((stop) => stop.crowdLevel === "RAMAI")
      .map((stop) => ({ dayNumber: index + 1, date: day.date, stop }))
  );
}

/* ---------- Pencarian ---------- */

export function searchItineraries(items: ItineraryListItem[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => item.title.toLowerCase().includes(needle));
}

export function sortItineraries(items: ItineraryListItem[]) {
  return [...items].sort(
    (a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title, "id")
  );
}

/* ---------- Sanitasi input Server Action ---------- */

export type ItineraryValidation<T> =
  | { ok: true; value: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

const asRecord = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

const asTrimmed = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";

const asInteger = (value: unknown) => {
  const number = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(number) ? Math.round(number) : NaN;
};

function validateHeader(source: Record<string, unknown>): ItineraryValidation<ItineraryCreateInput> {
  const title = asTrimmed(source.title, ITINERARY_MAX_TITLE_LENGTH);
  const startDate = source.startDate;
  const endDate = source.endDate;
  const participants = asInteger(source.participants);
  const budget = asInteger(source.budget);
  const fieldErrors: Record<string, string> = {};

  if (!title) fieldErrors.title = "Judul itinerary wajib diisi.";
  if (!isValidDateString(startDate)) fieldErrors.startDate = "Tanggal mulai tidak valid.";
  if (!isValidDateString(endDate)) fieldErrors.endDate = "Tanggal selesai tidak valid.";
  if (isValidDateString(startDate) && isValidDateString(endDate)) {
    if (endDate < startDate) fieldErrors.endDate = "Tanggal selesai harus setelah tanggal mulai.";
    else if (dateRangeLength(startDate, endDate) > ITINERARY_MAX_DAYS) {
      fieldErrors.endDate = `Rentang tanggal maksimal ${ITINERARY_MAX_DAYS} hari.`;
    }
  }
  if (!Number.isFinite(participants) || participants < 1 || participants > ITINERARY_MAX_PARTICIPANTS) {
    fieldErrors.participants = `Jumlah orang harus 1–${ITINERARY_MAX_PARTICIPANTS}.`;
  }
  if (!Number.isFinite(budget) || budget < 0 || budget > ITINERARY_MAX_BUDGET) {
    fieldErrors.budget = "Batas budget tidak valid.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Periksa kembali informasi perjalanan.", fieldErrors };
  }

  return {
    ok: true,
    value: {
      title,
      startDate: startDate as string,
      endDate: endDate as string,
      participants,
      budget,
    },
  };
}

export function parseItineraryCreateInput(value: unknown): ItineraryValidation<ItineraryCreateInput> {
  const source = asRecord(value);
  if (!source) return { ok: false, message: "Data itinerary tidak valid." };
  return validateHeader(source);
}

function parseStop(value: unknown): ItineraryStop | null {
  const source = asRecord(value);
  if (!source) return null;
  const category = asRecord(source.category);
  const district = asRecord(source.district);
  const openingHours = asRecord(source.openingHours);
  const cost = asInteger(source.costPerPerson);
  const crowdLevel = source.crowdLevel;
  const startTime = source.startTime;
  const endTime = source.endTime;

  if (
    typeof source.id !== "string" ||
    typeof source.destinationId !== "string" ||
    typeof source.destinationSlug !== "string" ||
    !asTrimmed(source.destinationName, 120) ||
    !category ||
    typeof category.id !== "string" ||
    typeof category.name !== "string" ||
    !district ||
    typeof district.id !== "string" ||
    typeof district.name !== "string" ||
    !openingHours ||
    !isValidTimeString(openingHours.open) ||
    !isValidTimeString(openingHours.close) ||
    !isValidTimeString(startTime) ||
    !isValidTimeString(endTime) ||
    !Number.isFinite(cost) ||
    cost < 0 ||
    cost > ITINERARY_MAX_BUDGET ||
    (crowdLevel !== null && crowdLevel !== "SEPI" && crowdLevel !== "SEDANG" && crowdLevel !== "RAMAI")
  ) {
    return null;
  }

  return {
    id: source.id,
    destinationId: source.destinationId,
    destinationSlug: source.destinationSlug,
    destinationName: asTrimmed(source.destinationName, 120),
    category: { id: category.id as ItineraryStop["category"]["id"], name: atMost(category.name as string, 60) },
    district: { id: district.id, name: atMost(district.name as string, 60) },
    openingHours: { open: openingHours.open, close: openingHours.close },
    startTime,
    endTime,
    costPerPerson: cost,
    crowdLevel,
    crowdUpdatedAt: typeof source.crowdUpdatedAt === "string" ? source.crowdUpdatedAt : undefined,
    source: source.source === "AUTO" ? "AUTO" : "MANUAL",
    reason: source.source === "AUTO" ? asTrimmed(source.reason, 200) || undefined : undefined,
  };
}

const atMost = (value: string, max: number) => value.trim().slice(0, max);

export function parseItinerarySaveInput(value: unknown): ItineraryValidation<ItinerarySaveInput> {
  const source = asRecord(value);
  if (!source) return { ok: false, message: "Data itinerary tidak valid." };
  const header = validateHeader(source);
  if (!header.ok) return header;

  const rawDays = Array.isArray(source.days) ? source.days : [];
  const byDate = new Map<string, ItineraryStop[]>();
  for (const rawDay of rawDays.slice(0, ITINERARY_MAX_DAYS)) {
    const day = asRecord(rawDay);
    if (!day || !isValidDateString(day.date)) continue;
    const stops = Array.isArray(day.stops) ? day.stops.slice(0, ITINERARY_MAX_STOPS_PER_DAY) : [];
    byDate.set(
      day.date,
      stops.flatMap((stop) => {
        const parsed = parseStop(stop);
        return parsed ? [parsed] : [];
      })
    );
  }

  const days = buildItineraryDays(header.value.startDate, header.value.endDate, []).map((day) => ({
    ...day,
    stops: byDate.get(day.date) ?? [],
  }));

  return { ok: true, value: { ...header.value, days } };
}

export function parseItineraryRenameInput(value: unknown): ItineraryValidation<{ id: string; title: string }> {
  const source = asRecord(value);
  if (!source || typeof source.id !== "string" || !source.id) {
    return { ok: false, message: "Itinerary tidak valid." };
  }
  const title = asTrimmed(source.title, ITINERARY_MAX_TITLE_LENGTH);
  if (!title) return { ok: false, message: "Judul itinerary wajib diisi.", fieldErrors: { title: "Judul itinerary wajib diisi." } };
  return { ok: true, value: { id: source.id, title } };
}

/** Apakah stop berasal dari destinasi yang sedang ramai. */
export function isCrowded(stop: ItineraryStop) {
  return stop.crowdLevel === "RAMAI";
}

/** Destinasi -> snapshot stop untuk dipilih dari picker. */
export function destinationOptionToStop(
  option: {
    id: string;
    slug: string;
    name: string;
    category: ItineraryStop["category"];
    district: ItineraryStop["district"];
    openingHours: { open: string; close: string };
    estimatedCostPerPerson: number;
    crowdLevel: ItineraryStop["crowdLevel"];
    crowdUpdatedAt?: string;
  },
  day: ItineraryDay
): ItineraryStop {
  const times = defaultStopTimes(option, day);
  return {
    id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    destinationId: option.id,
    destinationSlug: option.slug,
    destinationName: option.name,
    category: option.category,
    district: option.district,
    openingHours: option.openingHours,
    startTime: times.startTime,
    endTime: times.endTime,
    costPerPerson: option.estimatedCostPerPerson,
    crowdLevel: option.crowdLevel,
    crowdUpdatedAt: option.crowdUpdatedAt,
  };
}

/** Destinasi publik -> option picker. */
export function toDestinationOption(
  destination: PublicDestination,
  openingHours: { open: string; close: string },
  estimatedCostPerPerson: number,
  priceUnit: string,
  crowdUpdatedAt?: string
) {
  return {
    id: destination.id,
    slug: destination.slug,
    name: destination.name,
    category: destination.category,
    district: destination.district,
    openingHours,
    estimatedCostPerPerson,
    priceUnit,
    crowdLevel: destination.crowdLevel,
    crowdUpdatedAt,
    imageUrl: destination.imageUrl,
    imageAlt: destination.imageAlt,
  };
}

/* ---------- Itinerary cerdas ---------- */

export const ITINERARY_PACES: { value: ItineraryPace; label: string; hint: string }[] = [
  { value: "SANTAI", label: "Santai", hint: "2 destinasi/hari" },
  { value: "SEDANG", label: "Sedang", hint: "3 destinasi/hari + makan siang" },
  { value: "PADAT", label: "Padat", hint: "4 destinasi/hari + makan siang" },
];

const isPace = (value: unknown): value is ItineraryPace =>
  value === "SANTAI" || value === "SEDANG" || value === "PADAT";

function asIdList(value: unknown, max = 10): number[] {
  if (!Array.isArray(value)) return [];
  const ids = value.map((item) => asInteger(item)).filter((id) => Number.isFinite(id) && id > 0);
  return [...new Set(ids)].slice(0, max);
}

export function parseItineraryGenerateInput(value: unknown): ItineraryValidation<ItineraryGenerateInput> {
  const source = asRecord(value);
  if (!source) return { ok: false, message: "Data itinerary tidak valid." };
  // Judul boleh kosong: backend membuat judul otomatis ("Liburan 2 hari").
  const header = validateHeader({ ...source, title: asTrimmed(source.title, ITINERARY_MAX_TITLE_LENGTH) || "-" });
  if (!header.ok) return header;
  if (!isPace(source.pace)) {
    return { ok: false, message: "Pilih kecepatan perjalanan.", fieldErrors: { pace: "Pilih kecepatan perjalanan." } };
  }
  return {
    ok: true,
    value: {
      ...header.value,
      title: asTrimmed(source.title, ITINERARY_MAX_TITLE_LENGTH),
      pace: source.pace,
      categoryIds: asIdList(source.categoryIds),
    },
  };
}

export function parseItineraryRegenerateInput(value: unknown): ItineraryValidation<ItineraryRegenerateInput> {
  const source = asRecord(value) ?? {};
  const result: ItineraryRegenerateInput = {};
  if (source.pace !== undefined) {
    if (!isPace(source.pace)) return { ok: false, message: "Kecepatan perjalanan tidak valid." };
    result.pace = source.pace;
  }
  if (source.categoryIds !== undefined) result.categoryIds = asIdList(source.categoryIds);
  return { ok: true, value: result };
}

/** id jadwal di backend (angka) untuk stop yang sudah tersimpan; null untuk stop baru. */
export function backendItemId(stop: Pick<ItineraryStop, "id">): number | null {
  return /^\d+$/.test(stop.id) ? Number(stop.id) : null;
}

const DAY_NAMES = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"] as const; // getUTCDay()
const DAY_ORDER = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"] as const;

/**
 * Jam buka destinasi pada tanggal tertentu dari open_hours backend, aturan sama dengan backend:
 * "setiap_hari", rentang ("senin-jumat"), atau satu hari ("sabtu"); hari spesifik menimpa rentang.
 * Tidak diketahui -> 00:00–23:59 (tidak membatasi).
 */
export function openingHoursForDate(openHours: Record<string, unknown> | null | undefined, date: string) {
  const fallback = { open: "00:00", close: "23:59" };
  if (!openHours || !isValidDateString(date)) return fallback;
  const today = DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()];
  const keyOf = (key: string) => key.trim().toLowerCase().replace(/['’]/g, "");
  const covers = (key: string) => {
    const k = keyOf(key);
    if (["setiap_hari", "setiap hari", "setiaphari", "harian"].includes(k)) return 1;
    if (k === today) return 2;
    const [first, last] = k.split("-");
    const a = DAY_ORDER.indexOf(first as (typeof DAY_ORDER)[number]);
    const b = DAY_ORDER.indexOf(last as (typeof DAY_ORDER)[number]);
    const t = DAY_ORDER.indexOf(today);
    if (a < 0 || b < 0) return 0;
    const span = (b - a + 7) % 7;
    return (t - a + 7) % 7 <= span ? 1 : 0;
  };
  let best: { rank: number; value: unknown } | null = null;
  for (const [key, value] of Object.entries(openHours)) {
    const rank = covers(key);
    if (rank > 0 && (!best || rank > best.rank)) best = { rank, value };
  }
  if (!best || typeof best.value !== "string") return fallback;
  const match = /^\s*(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})\s*$/.exec(best.value);
  if (!match) return fallback;
  const pad = (v: string) => v.padStart(2, "0");
  return { open: `${pad(match[1])}:${match[2]}`, close: `${pad(match[3])}:${match[4]}` };
}
