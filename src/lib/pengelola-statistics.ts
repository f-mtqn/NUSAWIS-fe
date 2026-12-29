import type { StatisticsPeriod } from "@/types/admin";
import { formatDateLong, formatDateShort, formatDayOfMonth, formatRangeShort } from "@/utils/format";

export const PENGELOLA_STATISTICS_PARAMS = {
  from: "dari",
  to: "sampai",
} as const;

export const PENGELOLA_STATISTICS_MAX_DAYS = 90;

export const statisticsRange = (today: string): StatisticsPeriod => ({ from: "2000-01-01", to: today });

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const DAY_MS = 86_400_000;
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toIso(toTime(value)) === value;
}

export const addDays = (iso: string, days: number) => toIso(toTime(iso) + days * DAY_MS);

export const rangeLengthDays = (from: string, to: string) =>
  Math.round((toTime(to) - toTime(from)) / DAY_MS) + 1;

export const lastDays = (to: string, days: number): StatisticsPeriod => ({
  from: addDays(to, -(days - 1)),
  to,
});

export type PeriodErrors = Partial<Record<"from" | "to", string>>;
export const hasPeriodErrors = (errors: PeriodErrors) => Boolean(errors.from || errors.to);

export function validatePeriod(from: string, to: string, range?: StatisticsPeriod): PeriodErrors {
  const errors: PeriodErrors = {};
  if (!from) errors.from = "Tanggal mulai wajib diisi.";
  else if (!isIsoDate(from)) errors.from = "Tanggal mulai tidak valid.";
  if (!to) errors.to = "Tanggal selesai wajib diisi.";
  else if (!isIsoDate(to)) errors.to = "Tanggal selesai tidak valid.";
  if (hasPeriodErrors(errors)) return errors;

  if (from > to) return { to: "Tanggal selesai harus sama dengan atau setelah tanggal mulai." };
  if (range && from < range.from) errors.from = `Data tersedia mulai ${formatDateLong(range.from)}.`;
  if (range && to > range.to) errors.to = `Data tersedia sampai ${formatDateLong(range.to)}.`;
  if (!hasPeriodErrors(errors) && rangeLengthDays(from, to) > PENGELOLA_STATISTICS_MAX_DAYS) {
    errors.to = `Periode maksimal ${PENGELOLA_STATISTICS_MAX_DAYS} hari.`;
  }
  return errors;
}

export interface StatisticsPageState {
  period?: StatisticsPeriod;
  periodInvalid?: boolean;
}

export function parseStatisticsParams(params: RawParams, today: string): StatisticsPageState {
  const from = first(params[PENGELOLA_STATISTICS_PARAMS.from])?.trim();
  const to = first(params[PENGELOLA_STATISTICS_PARAMS.to])?.trim();
  const hasPeriod = Boolean(from || to);
  const errors = hasPeriod ? validatePeriod(from ?? "", to ?? "", statisticsRange(today)) : {};
  const valid = hasPeriod && !hasPeriodErrors(errors);

  return {
    period: valid ? { from: from!, to: to! } : undefined,
    periodInvalid: hasPeriod && !valid ? true : undefined,
  };
}

export const describePeriodShort = (period: StatisticsPeriod) =>
  period.from === period.to ? formatDateShort(period.from) : formatRangeShort(period.from, period.to);

export function describePeriod(period: StatisticsPeriod) {
  if (period.from === period.to) return formatDateLong(period.from);
  if (period.from.slice(0, 7) === period.to.slice(0, 7)) {
    return `${formatDayOfMonth(period.from)}–${formatDateLong(period.to)}`;
  }
  return `${formatDateLong(period.from)} – ${formatDateLong(period.to)}`;
}

export const formatDateNoYear = (iso: string) => formatDateLong(iso).replace(/ \d{4}$/, "");

export function describePeriodNoYear(period: StatisticsPeriod) {
  return describePeriod(period).replace(/ \d{4}$/, "");
}

export const sharePercent = (count: number, total: number) =>
  total > 0 ? Math.round((count / total) * 10_000) / 100 : 0;
