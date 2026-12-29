import { toSchedule } from "@/lib/opening-hours";
import type { BackendManagedDetail } from "@/types/backend";

/** Kunci objek diurutkan agar perbandingan tidak bergantung urutan penyimpanan. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v
  ) ?? "null";

/** true bila hari & jam di form sama dengan yang tersimpan (jadwal yang lebih rumit tetap utuh). */
export function sameSchedule(openHours: BackendManagedDetail["open_hours"], days: number[], hours: { open: string; close: string }) {
  const schedule = toSchedule(openHours);
  if (!schedule) return days.length === 0;
  return (
    schedule.open === hours.open &&
    schedule.close === hours.close &&
    canonical(schedule.days) === canonical([...days].sort((a, b) => a - b))
  );
}

/** Hanya field payload yang berbeda dari data tersimpan, supaya riwayat perubahan mencatat yang benar-benar diubah. */
export function changedFields(current: BackendManagedDetail, payload: Record<string, unknown>): Record<string, unknown> {
  const before: Record<string, unknown> = {
    ...current,
    category_id: current.category.id,
    district_id: current.district.id,
    facilities: current.facilities ?? [],
    attributes: current.attributes ?? {},
  };
  const comparable = (key: string, value: unknown) =>
    canonical(key === "facilities" && Array.isArray(value) ? [...value].sort() : (value ?? null));
  return Object.fromEntries(Object.entries(payload).filter(([key, value]) => comparable(key, value) !== comparable(key, before[key])));
}
