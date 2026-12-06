/**
 * Data contoh (fiktif) untuk Admin › Form Destinasi.
 * HANYA diimpor oleh service layer (src/services/admin). Komponen UI menerima
 * data ini lewat props, tidak mengimpornya langsung.
 */
import type {
  CategoryAttributeField,
  DestinationDetail,
  DestinationListItem,
  DestinationPhoto,
  GeoBounds,
  GeoPoint,
  PhotoRules,
  ReferenceOption,
  Weekday,
} from "@/types/admin";
import { MASTER_DISTRICT_SEED, MASTER_FACILITY_SEED } from "./master-data";

/* ---------- Data referensi ---------- */
// Kategori, kecamatan, dan fasilitas dibaca service dari store data dasar (master-data.ts).

/** Batas wilayah fiktif Kabupaten ABC */
export const MOCK_REGION_BOUNDS: GeoBounds = { north: -7.1, south: -7.4, west: 110.2, east: 110.55 };

/** Titik tengah awal kecamatan, untuk membangkitkan lokasi contoh */
const DISTRICT_CENTERS: Record<string, GeoPoint> = Object.fromEntries(MASTER_DISTRICT_SEED.map((d) => [d.id, d.center]));

export const MOCK_WEEKDAYS: { id: Weekday; name: string; short: string }[] = [
  { id: "MON", name: "Senin", short: "Sen" },
  { id: "TUE", name: "Selasa", short: "Sel" },
  { id: "WED", name: "Rabu", short: "Rab" },
  { id: "THU", name: "Kamis", short: "Kam" },
  { id: "FRI", name: "Jumat", short: "Jum" },
  { id: "SAT", name: "Sabtu", short: "Sab" },
  { id: "SUN", name: "Minggu", short: "Min" },
];

export const MOCK_PHOTO_RULES: PhotoRules = {
  maxFiles: 5,
  maxBytes: 2 * 1024 * 1024,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
};

const opts = (...names: string[]): ReferenceOption[] =>
  names.map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name }));

/** Skema atribut per kategori (id kategori dari MOCK_CATEGORIES) */
export const MOCK_CATEGORY_ATTRIBUTES: Record<string, CategoryAttributeField[]> = {
  "objek-wisata": [
    {
      key: "jenis-wisata",
      label: "Jenis wisata",
      type: "select",
      required: true,
      options: opts("Wisata alam", "Wisata budaya", "Wisata buatan", "Wisata religi", "Wisata edukasi"),
    },
    { key: "durasi-kunjungan", label: "Durasi kunjungan", type: "number", unit: "menit", min: 1 },
    {
      key: "aktivitas-utama",
      label: "Aktivitas utama",
      type: "text",
      placeholder: "mis. Jalan santai, piknik, pengamatan alam",
      maxLength: 160,
    },
  ],
  kuliner: [
    {
      key: "jenis-hidangan",
      label: "Jenis hidangan",
      type: "select",
      required: true,
      options: opts("Makanan tradisional", "Makanan modern", "Kopi & minuman", "Jajanan pasar"),
    },
    {
      key: "sertifikat-halal",
      label: "Sertifikat halal",
      type: "select",
      required: true,
      options: opts("Sudah bersertifikat", "Dalam proses", "Belum ada"),
    },
    { key: "menu-andalan", label: "Menu andalan", type: "text", placeholder: "mis. Nasi liwet, wedang uwuh", maxLength: 160 },
  ],
  akomodasi: [
    {
      key: "tipe-akomodasi",
      label: "Tipe akomodasi",
      type: "select",
      required: true,
      options: opts("Hotel", "Homestay", "Villa", "Pondok wisata", "Glamping"),
    },
    { key: "jumlah-kamar", label: "Jumlah kamar", type: "number", required: true, unit: "kamar", min: 1 },
    { key: "jam-check-in", label: "Ketentuan check-in/out", type: "text", placeholder: "mis. Check-in 14.00, check-out 12.00" },
  ],
  transportasi: [
    {
      key: "moda",
      label: "Moda transportasi",
      type: "select",
      required: true,
      options: opts("Angkutan darat", "Perahu", "Ojek wisata", "Sewa kendaraan"),
    },
    { key: "rute", label: "Rute layanan", type: "textarea", required: true, placeholder: "mis. Terminal Aruna – Bukit Embun – Danau Seroja", maxLength: 300 },
  ],
  "kegiatan-layanan": [
    {
      key: "jenis-kegiatan",
      label: "Jenis kegiatan",
      type: "select",
      required: true,
      options: opts("Tur", "Kelas/lokakarya", "Festival/acara", "Olahraga petualangan"),
    },
    { key: "durasi-kegiatan", label: "Durasi kegiatan", type: "number", unit: "menit", min: 1 },
    { key: "minimal-peserta", label: "Minimal peserta", type: "number", unit: "orang", min: 1 },
  ],
  "jasa-pemandu": [
    {
      key: "spesialisasi",
      label: "Spesialisasi",
      type: "select",
      required: true,
      options: opts("Alam", "Budaya & sejarah", "Kuliner", "Fotografi"),
    },
    { key: "bahasa", label: "Bahasa yang dikuasai", type: "text", required: true, placeholder: "mis. Indonesia, Inggris, Jawa" },
    { key: "nomor-lisensi", label: "Nomor lisensi pemandu", type: "text", maxLength: 40 },
  ],
};

/* ---------- Foto placeholder (tanpa backend unggah) ---------- */

/** Gambar SVG inline sebagai pengganti foto sungguhan dalam mode mock. */
export function mockPhotoUrl(label: string, seed = 0) {
  const hues = [199, 152, 28, 262, 340];
  const hue = hues[Math.abs(seed) % hues.length];
  const safe = label.replace(/[<>&"]/g, "");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${hue} 55% 78%)"/><stop offset="1" stop-color="hsl(${hue} 45% 52%)"/></linearGradient></defs>` +
    `<rect width="400" height="300" fill="url(#g)"/>` +
    `<path d="M0 230 L90 150 L150 200 L240 110 L400 240 L400 300 L0 300Z" fill="hsl(${hue} 40% 38%)" opacity=".55"/>` +
    `<circle cx="320" cy="70" r="28" fill="#fff" opacity=".7"/>` +
    `<text x="20" y="284" font-family="sans-serif" font-size="18" fill="#fff">${safe}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ---------- Detail destinasi ---------- */

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function photo(item: DestinationListItem, index: number, isCover: boolean): DestinationPhoto {
  return {
    id: `${item.id}-foto-${index + 1}`,
    url: mockPhotoUrl(item.name, hash(item.id) + index),
    fileName: `${slug(item.name)}${index ? `-${index + 1}` : ""}.webp`,
    sizeBytes: 900_000 + ((hash(item.id) + index * 137_000) % 900_000),
    isCover,
  };
}

/** Atribut contoh: ambil opsi/nilai deterministik dari skema kategori. */
function sampleAttributes(categoryId: string, seed: number): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const field of MOCK_CATEGORY_ATTRIBUTES[categoryId] ?? []) {
    if (field.type === "select") result[field.key] = field.options[seed % field.options.length].id;
    else if (field.type === "number") result[field.key] = 30 + (seed % 6) * 30;
    else if (field.required) result[field.key] = field.placeholder?.replace(/^mis\.\s*/, "") ?? "-";
  }
  return result;
}

const ALL_DAYS: Weekday[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/** Bangkitkan detail lengkap dari baris daftar secara deterministik. */
export function buildMockDestinationDetail(item: DestinationListItem): DestinationDetail {
  const seed = hash(item.id);
  const center = DISTRICT_CENTERS[item.district.id] ?? DISTRICT_CENTERS.aruna;
  const offset = (n: number) => Math.round((((seed >> n) % 200) - 100) * 0.00012 * 1e6) / 1e6;
  const minPrice = 5_000 * (1 + (seed % 4));

  return {
    ...item,
    description: `${item.name} berada di Kecamatan ${item.district.name}. Deskripsi ini adalah data contoh yang dapat diperbarui oleh admin.`,
    location: { lat: +(center.lat + offset(2)).toFixed(6), lng: +(center.lng + offset(5)).toFixed(6) },
    price: { min: minPrice, max: minPrice + 10_000 },
    operatingDays: seed % 3 === 0 ? ALL_DAYS.slice(0, 5) : ALL_DAYS,
    hours: { open: "08:00", close: seed % 2 ? "17:00" : "21:00" },
    capacity: 50 * (1 + (seed % 8)),
    facilityIds: MASTER_FACILITY_SEED.filter((_, i) => (seed >> i) % 3 !== 0).map((f) => f.id),
    attributes: sampleAttributes(item.category.id, seed),
    photos: item.status === "DRAFT" && seed % 2 ? [] : [photo(item, 0, true), photo(item, 1, false)],
  };
}

/** Detail yang ditulis tangan untuk destinasi pada desain. */
const FEATURED_DETAILS: Record<string, Partial<DestinationDetail>> = {
  "dst-001": {
    description:
      "Taman di lembah Aruna dengan jalur jalan santai, area piknik keluarga, dan pemandangan perbukitan saat pagi hari.",
    location: { lat: -7.24512, lng: 110.38524 },
    price: { min: 15_000, max: 25_000 },
    operatingDays: ALL_DAYS,
    hours: { open: "08:00", close: "17:00" },
    capacity: 200,
    facilityIds: ["parkir", "toilet", "musala", "tempat-sampah"],
    attributes: { "jenis-wisata": "wisata-alam", "durasi-kunjungan": 120, "aktivitas-utama": "Jalan santai, piknik, pengamatan alam" },
  },
};

/* ---------- "Database" detail in-memory ---------- */

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockDestinationDetails?: Map<string, DestinationDetail>;
};

const detailStore = () => (globalStore.__nusawisMockDestinationDetails ??= new Map());

/** Detail tersimpan, atau dibangkitkan dari baris daftar bila belum pernah disimpan. */
export function getMockDestinationDetail(item: DestinationListItem): DestinationDetail {
  const stored = detailStore().get(item.id);
  // Data daftar (status, nama, dll.) bisa berubah dari halaman lain → selalu pakai yang terbaru
  if (stored) return { ...stored, ...item };
  return { ...buildMockDestinationDetail(item), ...FEATURED_DETAILS[item.id] };
}

export function setMockDestinationDetail(detail: DestinationDetail) {
  detailStore().set(detail.id, detail);
}
