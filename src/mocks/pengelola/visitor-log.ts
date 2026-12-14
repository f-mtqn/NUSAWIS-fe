/**
 * Data contoh log pencatatan pengunjung per destinasi (satu hari operasional).
 * Disimpan di globalThis agar perubahan dari Server Action bertahan saat hot
 * reload; hilang ketika server dev dimulai ulang. HANYA untuk mode mock.
 */
import { toWibIso } from "@/mocks/admin/destinations";
import type { VisitorEntryType, VisitorLogEntry, VisitorLogTotals } from "@/types/pengelola";

export const MOCK_PENGELOLA_TODAY = "2026-10-26";
export const MOCK_PENGELOLA_NOW = "2026-10-26T10:30:00+07:00";
const RECORDER = "Budi";
const DAY_START_MS = Date.parse(`${MOCK_PENGELOLA_TODAY}T00:00:00+07:00`);

type SeedEntry = [time: string, type: VisitorEntryType, count: number];

const SEED: Record<string, SeedEntry[]> = {
  "dst-001": [
    ["08:00", "MASUK", 100],
    ["09:00", "MASUK", 60],
    ["09:45", "KELUAR", 60],
    ["10:30", "MASUK", 20],
  ],
  "dst-018": [
    ["08:00", "MASUK", 80],
    ["09:30", "MASUK", 40],
    ["10:00", "KELUAR", 25],
  ],
};

interface VisitorStore {
  /** "Sekarang" versi data contoh; maju satu menit setiap pencatatan. */
  clock: string;
  entries: Record<string, VisitorLogEntry[]>;
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockPengelolaVisitors?: VisitorStore;
};

function buildStore(): VisitorStore {
  const entries: Record<string, VisitorLogEntry[]> = {};
  for (const [destinationId, rows] of Object.entries(SEED)) {
    entries[destinationId] = rows.map(([time, type, count], index) => ({
      id: `vis-${destinationId}-${index + 1}`,
      at: `${MOCK_PENGELOLA_TODAY}T${time}:00+07:00`,
      type,
      count,
      recorder: RECORDER,
    }));
  }
  return { clock: MOCK_PENGELOLA_NOW, entries };
}

function getStore(): VisitorStore {
  globalStore.__nusawisMockPengelolaVisitors ??= buildStore();
  return globalStore.__nusawisMockPengelolaVisitors;
}

/** Terbaru lebih dahulu. */
export function getMockVisitorLog(destinationId: string): VisitorLogEntry[] {
  return [...(getStore().entries[destinationId] ?? [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function getMockVisitorTotals(destinationId: string): VisitorLogTotals {
  const entries = getStore().entries[destinationId] ?? [];
  const total = (type: VisitorEntryType) =>
    entries.filter((entry) => entry.type === type).reduce((sum, entry) => sum + entry.count, 0);
  const masuk = total("MASUK");
  const keluar = total("KELUAR");
  return { entries: masuk, exits: keluar, inside: Math.max(0, masuk - keluar) };
}

export const getMockVisitorUpdatedAt = () => getStore().clock;

/**
 * Tambah satu baris log pada "jam" data contoh (maju satu menit).
 * Validasi jumlah & sisa pengunjung dilakukan service/action sebelum memanggil ini.
 */
export function appendMockVisitorEntry(
  destinationId: string,
  type: VisitorEntryType,
  count: number
): { entry: VisitorLogEntry; updatedAt: string } {
  const store = getStore();
  const now = Date.parse(store.clock);
  // Jaga agar jam data contoh tidak melewati hari operasional.
  const next = Math.min(now + 60_000, DAY_START_MS + 23 * 3_600_000 + 59 * 60_000);
  store.clock = toWibIso(next);

  const entry: VisitorLogEntry = {
    id: `vis-${destinationId}-${next}`,
    at: store.clock,
    type,
    count,
    recorder: RECORDER,
  };
  store.entries[destinationId] = [...(store.entries[destinationId] ?? []), entry];
  return { entry, updatedAt: store.clock };
}
