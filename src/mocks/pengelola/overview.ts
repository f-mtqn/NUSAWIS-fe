/**
 * Data contoh ringkasan operasional per destinasi: kunjungan masuk harian
 * 20–26 Oktober 2026 (sumber angka yang sama untuk chart Ringkasan dan
 * Statistik). Destinasi lain yang kelak ditugaskan mendapat angka deterministik.
 */
import type { DailyValue } from "@/types/admin";
import type { StatisticsPeriod } from "@/types/admin";

export const MOCK_OVERVIEW_PERIOD: StatisticsPeriod = { from: "2026-10-20", to: "2026-10-26" };
export const MOCK_OVERVIEW_UPDATED_AT = "2026-10-26T10:30:00+07:00";

const DATES = [
  "2026-10-20",
  "2026-10-21",
  "2026-10-22",
  "2026-10-23",
  "2026-10-24",
  "2026-10-25",
  "2026-10-26",
];

const VISITS: Record<string, number[]> = {
  "dst-001": [120, 140, 160, 130, 210, 260, 180],
  "dst-018": [90, 110, 130, 120, 180, 220, 150],
};

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function fallbackVisits(destinationId: string) {
  const seed = hash(destinationId);
  return DATES.map((_, index) => 90 + ((seed >> (index * 3)) % 13) * 12 + (index >= 4 ? 40 : 0));
}

export function getMockVisits(destinationId: string): { period: StatisticsPeriod; daily: DailyValue[]; total: number } {
  const values = VISITS[destinationId] ?? fallbackVisits(destinationId);
  const daily = DATES.map((date, index) => ({ date, value: values[index] }));
  return {
    period: { ...MOCK_OVERVIEW_PERIOD },
    daily,
    total: values.reduce((sum, value) => sum + value, 0),
  };
}
