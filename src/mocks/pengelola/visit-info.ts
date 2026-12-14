/**
 * Data contoh informasi publik destinasi untuk Update Info Wisata.
 * Foto memakai koleksi Unsplash yang sudah dipakai situs publik; komponen
 * menampilkan gradien + ikon sebagai cadangan bila gambar gagal dimuat.
 *
 * Perubahan teks disimpan di globalThis (mode mock) agar bertahan saat hot
 * reload. Perubahan foto hanya state sesi klien (tidak ada unggah berkas nyata).
 */
import { toWibIso } from "@/mocks/admin/destinations";
import type { DestinationInfoInput, DestinationPhotoSlot } from "@/types/pengelola";

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&q=80`;

const photo = (id: string, url: string, caption: string, fileName: string): DestinationPhotoSlot => ({
  id,
  url,
  caption,
  fileName,
});

export const MOCK_DESTINATION_PHOTOS: Record<string, DestinationPhotoSlot[]> = {
  "dst-001": [
    photo("dst-001-foto-1", unsplash("1555400038-63f5ba517a47"), "Foto utama Taman Lembah Aruna", "taman-lembah-aruna.webp"),
    photo("dst-001-foto-2", unsplash("1501555088652-021faa106b9b"), "Jalur jalan kaki", "jalur-jalan-kaki.webp"),
    photo("dst-001-foto-3", unsplash("1449158743715-0a90ebb6d2d8"), "Area piknik", "area-piknik.webp"),
    photo("dst-001-foto-4", unsplash("1469474968028-56623f02e42e"), "Pintu masuk", "pintu-masuk.webp"),
  ],
  "dst-018": [
    photo("dst-018-foto-1", unsplash("1537996194471-e657df975ab4"), "Foto utama Danau Seroja", "danau-seroja.webp"),
    photo("dst-018-foto-2", unsplash("1506905925346-21bda4d32df4"), "Dermaga dan panorama", "dermaga-seroja.webp"),
    photo("dst-018-foto-3", unsplash("1433086966358-54859d0ed716"), "Jalur menuju air terjun", "jalur-seroja.webp"),
    photo("dst-018-foto-4", unsplash("1500534314209-a25ddb2bd429"), "Area piknik", "piknik-seroja.webp"),
  ],
};

type VisitInfoRecord = Omit<DestinationInfoInput, "destinationId"> & { savedAt: string };

const SEED: Record<string, VisitInfoRecord> = {
  "dst-001": {
    description:
      "Ruang rekreasi alam di Kecamatan Aruna dengan jalur jalan kaki dan area piknik keluarga. Akses kursi roda terbatas pada area masuk.",
    operatingDays: "Setiap hari (Senin–Minggu)",
    hours: { open: "08:00", close: "17:00" },
    contact: "08xx-xxxx-0101",
    price: { min: 15_000, max: 25_000 },
    facilityIds: ["parkir", "toilet", "musala", "area-piknik", "jalur-pejalan-kaki"],
    savedAt: "2026-10-25T16:00:00+07:00",
  },
  "dst-018": {
    description:
      "Danau alami di Kecamatan Seroja dengan dermaga kayu, jalur pejalan kaki, dan area piknik keluarga. Sewa perahu tersedia setiap akhir pekan.",
    operatingDays: "Setiap hari (Senin–Minggu)",
    hours: { open: "07:00", close: "17:00" },
    contact: "08xx-xxxx-0202",
    price: { min: 10_000, max: 20_000 },
    facilityIds: ["parkir", "toilet", "musala", "area-piknik"],
    savedAt: "2026-10-24T14:30:00+07:00",
  },
};

interface VisitInfoStore {
  /** "Sekarang" versi data contoh untuk cap waktu simpan. */
  clock: string;
  records: Record<string, VisitInfoRecord>;
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockPengelolaVisitInfo?: VisitInfoStore;
};

function getStore(): VisitInfoStore {
  globalStore.__nusawisMockPengelolaVisitInfo ??= {
    clock: "2026-10-26T10:30:00+07:00",
    records: SEED,
  };
  return globalStore.__nusawisMockPengelolaVisitInfo;
}

export function getMockVisitInfo(destinationId: string): VisitInfoRecord | null {
  const record = getStore().records[destinationId];
  if (!record) return null;
  return {
    ...record,
    hours: { ...record.hours },
    price: { ...record.price },
    facilityIds: [...record.facilityIds],
  };
}

/** Simpan informasi teks; mengembalikan cap waktu terbaru. */
export function saveMockVisitInfo(destinationId: string, input: Omit<DestinationInfoInput, "destinationId">) {
  const store = getStore();
  const savedAt = toWibIso(Date.parse(store.clock) + 60_000);
  store.clock = savedAt;
  store.records[destinationId] = {
    description: input.description,
    operatingDays: input.operatingDays,
    hours: { ...input.hours },
    contact: input.contact,
    price: { ...input.price },
    facilityIds: [...input.facilityIds],
    savedAt,
  };
  return { savedAt };
}

export function getMockDestinationPhotos(destinationId: string): DestinationPhotoSlot[] {
  return (MOCK_DESTINATION_PHOTOS[destinationId] ?? []).map((p) => ({ ...p }));
}
