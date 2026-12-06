/**
 * Data contoh (fiktif) untuk Admin › Kelola Kategori & Data Dasar.
 * HANYA diimpor oleh mock lain dan service layer (src/services/admin).
 * Komponen UI menerima data ini lewat props.
 *
 * File ini adalah SATU sumber data referensi (kategori, kecamatan, fasilitas,
 * ambang keramaian). Kelola Destinasi, Form Destinasi, dan halaman ini membaca
 * dari store yang sama sehingga nama & jumlahnya selalu cocok.
 * Jumlah pemakaian (usageCount) TIDAK disimpan di sini; service menghitungnya
 * dari store destinasi.
 */
import type {
  CategoryMaster,
  CrowdThresholds,
  DistrictMaster,
  FacilityMaster,
  GeoPoint,
} from "@/types/admin";

/* ---------- Seed ---------- */

const SEED_AUDIT = {
  updatedAt: "2026-10-20T10:00:00+07:00",
  updatedBy: { id: "adm-001", name: "Sinta" },
};

/** Urutan mengikuti desain. Deskripsi dapat diubah admin. */
export const MASTER_CATEGORY_SEED: { id: string; name: string; description: string }[] = [
  {
    id: "objek-wisata",
    name: "Objek Wisata",
    description: "Tempat wisata alam, budaya, buatan, religi, dan edukasi yang dapat dikunjungi wisatawan.",
  },
  {
    id: "kuliner",
    name: "Kuliner",
    description: "Rumah makan, kedai, warung, dan usaha makanan atau minuman khas daerah.",
  },
  {
    id: "akomodasi",
    name: "Akomodasi",
    description: "Penginapan seperti hotel, wisma, homestay, villa, dan pondok wisata.",
  },
  {
    id: "transportasi",
    name: "Transportasi",
    description: "Layanan angkutan wisata, ojek wisata, sewa perahu, dan antar-jemput.",
  },
  {
    id: "jasa-pemandu",
    name: "Jasa Pemandu",
    description: "Pemandu wisata perorangan atau kelompok yang mendampingi kunjungan.",
  },
  {
    id: "kegiatan-layanan",
    name: "Kegiatan/Layanan Wisata",
    description: "Paket kegiatan, kelas, tur, festival, dan layanan pendukung wisata lainnya.",
  },
];

/**
 * Sebaran 120 destinasi per kategori sesuai desain (48/30/18/10/6/8).
 * Dipakai generator destinasi; tampilan tetap menghitung ulang dari store.
 */
export const MASTER_CATEGORY_DISTRIBUTION: Record<string, number> = {
  "objek-wisata": 48,
  kuliner: 30,
  akomodasi: 18,
  transportasi: 10,
  "jasa-pemandu": 6,
  "kegiatan-layanan": 8,
};

export const MASTER_DISTRICT_SEED: { id: string; name: string; code: string; center: GeoPoint }[] = [
  { id: "aruna", name: "Aruna", code: "ABC.01", center: { lat: -7.2451, lng: 110.3852 } },
  { id: "seroja", name: "Seroja", code: "ABC.02", center: { lat: -7.1622, lng: 110.2813 } },
  { id: "puspa", name: "Puspa", code: "ABC.03", center: { lat: -7.3285, lng: 110.2694 } },
];

export const MASTER_FACILITY_SEED: { id: string; name: string }[] = [
  { id: "parkir", name: "Parkir" },
  { id: "toilet", name: "Toilet" },
  { id: "musala", name: "Musala" },
  { id: "akses-kursi-roda", name: "Akses kursi roda" },
  { id: "tempat-sampah", name: "Tempat sampah" },
  { id: "wifi", name: "Wi-Fi" },
];

export const MASTER_THRESHOLD_SEED = { quietBelow: 40, busyAbove: 75 };

/* ---------- "Database" in-memory ---------- */

export type CategoryRecord = Omit<CategoryMaster, "usageCount" | "attributeLabels">;
export type DistrictRecord = Omit<DistrictMaster, "usageCount">;
export type FacilityRecord = Omit<FacilityMaster, "usageCount">;

export interface MasterDataStore {
  categories: CategoryRecord[];
  districts: DistrictRecord[];
  facilities: FacilityRecord[];
  thresholds: CrowdThresholds;
}

function buildMasterDataStore(): MasterDataStore {
  return {
    categories: MASTER_CATEGORY_SEED.map((c) => ({ ...c, ...SEED_AUDIT })),
    districts: MASTER_DISTRICT_SEED.map((d) => ({ ...d, center: { ...d.center }, ...SEED_AUDIT })),
    facilities: MASTER_FACILITY_SEED.map((f) => ({ ...f, active: true, ...SEED_AUDIT })),
    thresholds: { ...MASTER_THRESHOLD_SEED, ...SEED_AUDIT },
  };
}

/** Disimpan di globalThis agar tidak ter-reset oleh hot reload; hilang saat server dev dimulai ulang. */
const globalStore = globalThis as typeof globalThis & { __nusawisMockMasterData?: MasterDataStore };

export function getMockMasterDataStore(): MasterDataStore {
  globalStore.__nusawisMockMasterData ??= buildMasterDataStore();
  return globalStore.__nusawisMockMasterData;
}

export function setMockMasterDataStore(patch: Partial<MasterDataStore>) {
  globalStore.__nusawisMockMasterData = { ...getMockMasterDataStore(), ...patch };
}
