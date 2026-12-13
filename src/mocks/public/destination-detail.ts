/**
 * Data contoh (fiktif) detail destinasi publik. Dibangkitkan deterministik dari
 * destinasi yang sama dengan kartu Beranda/Jelajahi, dengan override tulisan
 * tangan untuk destinasi pada desain Detail Wisata.
 *
 * HANYA diimpor oleh service layer (src/services/public). Komponen UI menerima
 * data lewat props.
 */
import type {
  CrowdLevel,
  DestinationCharacteristics,
  DestinationCrowdSnapshot,
  DestinationLocation,
  DestinationPhoto,
  DestinationVisitInfo,
  PublicCategoryId,
  PublicDestination,
  PublicDestinationDetail,
  PublicFacility,
} from "@/types/public";
import { MASTER_DISTRICT_SEED, MASTER_FACILITY_SEED } from "../admin/master-data";
import { getMockGalleryPhotos } from "./destinations";

/* ---------- Helper deterministik ---------- */

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const pick = <T,>(list: readonly T[], seed: number) => list[seed % list.length];

const facilityId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ---------- Referensi wilayah ---------- */

const DISTRICT_CENTERS: Record<string, { lat: number; lng: number }> = {
  ...Object.fromEntries(MASTER_DISTRICT_SEED.map((d) => [d.id, d.center])),
  // Kecamatan Lestari hanya ada di data publik (tidak ada di data dasar admin)
  lestari: { lat: -7.3012, lng: 110.3341 },
};

const VILLAGES: Record<string, string[]> = {
  aruna: ["Aruna", "Sukamaju", "Karanganyar"],
  seroja: ["Seroja", "Tanjungsari", "Mekarsari"],
  puspa: ["Puspa", "Wanasari", "Sidomulyo"],
  lestari: ["Lestari", "Sukamulya", "Girimulyo"],
};

const STREETS = ["Lembah", "Melati", "Kenanga", "Cempaka", "Anggrek", "Diponegoro", "Pahlawan", "Bukit Hijau", "Danau", "Pasar"];

/* ---------- Profil per kategori ---------- */

const PRICE_UNIT: Record<PublicCategoryId, string> = {
  "objek-wisata": "per orang",
  kuliner: "per porsi",
  akomodasi: "per malam",
  transportasi: "per trip",
  "jasa-pemandu": "per grup",
  "kegiatan-layanan": "per peserta",
};

const HOURS: Record<PublicCategoryId, { open: string; close: string }> = {
  "objek-wisata": { open: "08.00", close: "17.00" },
  kuliner: { open: "09.00", close: "21.00" },
  akomodasi: { open: "24 jam", close: "" },
  transportasi: { open: "07.00", close: "18.00" },
  "jasa-pemandu": { open: "08.00", close: "17.00" },
  "kegiatan-layanan": { open: "08.00", close: "16.00" },
};

const DESCRIPTION: Record<PublicCategoryId, (destination: PublicDestination) => string> = {
  "objek-wisata": (d) =>
    `${d.name} adalah ruang wisata alam di Kecamatan ${d.district.name} yang cocok untuk kunjungan santai bersama keluarga. Nikmati jalur pejalan kaki, area terbuka, dan pemandangan sekitar.`,
  kuliner: (d) =>
    `${d.name} menyajikan masakan dan minuman khas di Kecamatan ${d.district.name}. Tempat ini cocok untuk sarapan, makan siang, atau beristirahat sejenak.`,
  akomodasi: (d) =>
    `${d.name} menyediakan penginapan nyaman di Kecamatan ${d.district.name}. Cocok sebagai tempat beristirahat setelah menjelajah destinasi sekitar.`,
  transportasi: (d) =>
    `${d.name} melayani kebutuhan transportasi wisatawan di Kecamatan ${d.district.name} dengan armada dan rute yang menyesuaikan tujuan perjalanan.`,
  "jasa-pemandu": (d) =>
    `${d.name} menawarkan jasa pemandu wisata di Kecamatan ${d.district.name} untuk membantu Anda memahami alam, budaya, dan cerita setempat.`,
  "kegiatan-layanan": (d) =>
    `${d.name} menyelenggarakan kegiatan wisata di Kecamatan ${d.district.name}. Cocok untuk kelompok, keluarga, maupun kunjungan perorangan.`,
};

const CATEGORY_FACILITY_EXTRAS: Record<PublicCategoryId, string[]> = {
  "objek-wisata": ["Area piknik", "Jalur pejalan kaki"],
  kuliner: ["Area makan", "Wi-Fi"],
  akomodasi: ["Resepsionis"],
  transportasi: ["Titik jemput"],
  "jasa-pemandu": ["Perlengkapan tur"],
  "kegiatan-layanan": ["Peralatan kegiatan"],
};

/* ---------- Bangun bagian detail ---------- */

function buildFacilities(destination: PublicDestination): PublicFacility[] {
  const master = destination.facilityIds.flatMap((id) => {
    const facility = MASTER_FACILITY_SEED.find((f) => f.id === id);
    return facility ? [{ id: facility.id, name: facility.name }] : [];
  });
  const extras = CATEGORY_FACILITY_EXTRAS[destination.category.id].map((name) => ({
    id: facilityId(name),
    name,
  }));

  const seen = new Set<string>();
  return [...master, ...extras]
    .filter((facility) => {
      if (seen.has(facility.id)) return false;
      seen.add(facility.id);
      return true;
    })
    .slice(0, 6);
}

const OBJEK_JENIS = ["taman rekreasi alam", "wisata alam", "wisata budaya", "wisata edukasi"];
const OBJEK_AKTIVITAS = [
  "jalan kaki, piknik, menikmati taman",
  "fotografi, jalan santai, piknik",
  "menikmati pemandangan, jalan kaki",
  "edukasi alam, jalan santai",
];
const OBJEK_MEDAN = ["jalur datar dan tanah berbatu", "jalur bertangga dan berbatu", "jalur tanah landai"];

function buildCharacteristics(destination: PublicDestination, seed: number): DestinationCharacteristics {
  switch (destination.category.id) {
    case "objek-wisata": {
      const wheelchairAccessible = destination.facilityIds.includes("akses-kursi-roda");
      return {
        title: "Karakteristik Objek Wisata",
        items: [
          { label: "Jenis", value: pick(OBJEK_JENIS, seed) },
          { label: "Aktivitas", value: pick(OBJEK_AKTIVITAS, seed >> 1) },
          { label: "Medan", value: pick(OBJEK_MEDAN, seed >> 2) },
        ],
        note: wheelchairAccessible
          ? "Area utama dapat diakses kursi roda. Hubungi pengelola untuk kebutuhan kunjungan."
          : "Akses kursi roda terbatas pada area masuk. Hubungi pengelola untuk kebutuhan kunjungan.",
      };
    }
    case "kuliner":
      return {
        title: "Karakteristik Kuliner",
        items: [
          { label: "Jenis hidangan", value: pick(["makanan tradisional", "makanan modern", "kopi & minuman", "jajanan pasar"], seed) },
          { label: "Menu andalan", value: pick(["nasi liwet, wedang uwuh", "kopi robusta, pisang goreng", "sate ayam, es dawet", "nasi goreng, teh manis"], seed >> 1) },
          { label: "Sertifikat halal", value: pick(["sudah bersertifikat", "dalam proses", "belum ada"], seed >> 2) },
        ],
        note: "Ketersediaan menu dapat berubah. Hubungi pengelola untuk kebutuhan khusus.",
      };
    case "akomodasi":
      return {
        title: "Karakteristik Akomodasi",
        items: [
          { label: "Tipe akomodasi", value: pick(["homestay", "villa", "pondok wisata", "penginapan"], seed) },
          { label: "Jumlah kamar", value: `${4 + (seed % 16)} kamar` },
          { label: "Check-in/out", value: "Check-in 14.00, check-out 12.00" },
        ],
        note: "Ketersediaan kamar dapat berubah. Hubungi pengelola untuk pemesanan.",
      };
    case "transportasi":
      return {
        title: "Karakteristik Transportasi",
        items: [
          { label: "Moda", value: pick(["angkutan darat", "ojek wisata", "sewa kendaraan", "perahu"], seed) },
          { label: "Rute layanan", value: `Terminal ${destination.district.name} – ${destination.name} – pusat kota` },
          { label: "Titik jemput", value: `Pasar ${destination.district.name}` },
        ],
      };
    case "jasa-pemandu":
      return {
        title: "Karakteristik Jasa Pemandu",
        items: [
          { label: "Spesialisasi", value: pick(["alam", "budaya & sejarah", "kuliner", "fotografi"], seed) },
          { label: "Bahasa", value: pick(["Indonesia, Inggris", "Indonesia, Inggris, Jawa", "Indonesia"], seed >> 1) },
          { label: "Lisensi", value: "Terdaftar di Dinas Pariwisata" },
        ],
      };
    case "kegiatan-layanan":
      return {
        title: "Karakteristik Kegiatan & Layanan",
        items: [
          { label: "Jenis kegiatan", value: pick(["tur", "kelas/lokakarya", "festival/acara", "olahraga petualangan"], seed) },
          { label: "Durasi", value: `${60 + (seed % 4) * 30} menit` },
          { label: "Minimal peserta", value: `${2 + (seed % 6)} orang` },
        ],
      };
  }
}

const CROWD_RATIO: Record<CrowdLevel, [number, number]> = {
  SEPI: [0.08, 0.28],
  SEDANG: [0.4, 0.65],
  RAMAI: [0.75, 0.95],
};

const CAPACITY_BASE: Record<PublicCategoryId, number> = {
  "objek-wisata": 120,
  kuliner: 40,
  akomodasi: 30,
  transportasi: 12,
  "jasa-pemandu": 8,
  "kegiatan-layanan": 40,
};

function buildCrowd(destination: PublicDestination, seed: number, now: number): DestinationCrowdSnapshot {
  const base = CAPACITY_BASE[destination.category.id];
  const capacity = base + (seed % 5) * Math.round(base / 4);
  const [min, max] = CROWD_RATIO[destination.crowdLevel];
  const ratio = min + ((seed % 100) / 100) * (max - min);
  return {
    visitorCount: Math.max(1, Math.round(capacity * ratio)),
    capacity,
    level: destination.crowdLevel,
    updatedAt: new Date(now - (5 + (seed % 26)) * 60_000).toISOString(),
  };
}

function buildLocation(destination: PublicDestination, seed: number): DestinationLocation {
  const center = DISTRICT_CENTERS[destination.district.id] ?? DISTRICT_CENTERS.aruna;
  const street = pick(STREETS, seed);
  const number = 6 + (seed % 88);
  const village = pick(VILLAGES[destination.district.id] ?? [destination.district.name], seed >> 3);
  return {
    address: `Jl. ${street} No. ${number}, Desa ${village}, Kecamatan ${destination.district.name}, Kabupaten ABC`,
    shortAddress: `Jl. ${street} No. ${number}, Desa ${village}, Kabupaten ABC`,
    lat: +(center.lat + (((seed % 97) - 48) * 0.00025)).toFixed(6),
    lng: +(center.lng + ((((seed >> 5) % 97) - 48) * 0.00025)).toFixed(6),
  };
}

function buildVisit(destination: PublicDestination, seed: number): DestinationVisitInfo {
  const hours = HOURS[destination.category.id];
  const breakdown =
    destination.category.id === "objek-wisata" && destination.price.max > 0
      ? destination.price.min === destination.price.max
        ? [{ label: "Tiket", price: destination.price.min }]
        : [
            { label: "Anak", price: destination.price.min },
            { label: "Dewasa", price: destination.price.max },
          ]
      : [];

  return {
    days: "Setiap hari",
    open: hours.open,
    close: hours.close,
    price: destination.price,
    priceUnit: PRICE_UNIT[destination.category.id],
    priceBreakdown: breakdown,
    contact: {
      phone: `08xx-xxxx-${String(101 + (seed % 8800)).padStart(4, "0")}`,
      email: `pengelola.${destination.slug}@nusawis.example`,
    },
  };
}

function buildPhotos(destination: PublicDestination): DestinationPhoto[] {
  const gallery = getMockGalleryPhotos(destination.category.id, destination.imageUrl);
  return destination.imageUrl
    ? [{ url: destination.imageUrl, alt: destination.imageAlt }, ...gallery]
    : gallery;
}

/* ---------- Override destinasi desain ---------- */

/** Jam buka yang ditulis tangan untuk destinasi pada desain itinerary. */
const HOURS_OVERRIDES: Record<string, { open: string; close: string }> = {
  "warung-rasa-desa": { open: "10.00", close: "20.00" },
  "lokakarya-anyaman": { open: "09.00", close: "16.00" },
};

/** Override yang bergantung pada waktu (keramaian) dibangun saat dipanggil. */
function featuredOverrides(slug: string, now: number): Partial<PublicDestinationDetail> {
  if (slug === "lokakarya-anyaman") {
    return {
      description:
        "Lokakarya anyaman bersama perajin lokal di Kecamatan Aruna. Peserta belajar teknik dasar menganyam, mengenal bahan alami, dan membawa pulang karya sendiri.",
      characteristics: {
        title: "Karakteristik Kegiatan & Layanan",
        items: [
          { label: "Jenis kegiatan", value: "kelas/lokakarya" },
          { label: "Durasi", value: "120 menit" },
          { label: "Minimal peserta", value: "4 orang" },
        ],
        note: "Peralatan dan bahan disediakan pengelola. Hubungi pengelola untuk kebutuhan kelompok.",
      },
    };
  }

  if (slug !== "taman-lembah-aruna") return {};

  return {
    description:
      "Ruang rekreasi alam di Kecamatan Aruna dengan jalur jalan kaki dan area piknik keluarga. Tempat ini merupakan destinasi contoh dalam rancangan NUSAWIS.",
    visit: {
      days: "Setiap hari",
      open: "08.00",
      close: "17.00",
      price: { min: 15_000, max: 25_000 },
      priceUnit: "per orang",
      priceBreakdown: [
        { label: "Anak", price: 15_000 },
        { label: "Dewasa", price: 25_000 },
      ],
      contact: { phone: "08xx-xxxx-0101", email: "pengelola.taman-lembah-aruna@nusawis.example" },
    },
    facilities: [
      { id: "parkir", name: "Parkir" },
      { id: "toilet", name: "Toilet" },
      { id: "musala", name: "Musala" },
      { id: "area-piknik", name: "Area piknik" },
      { id: "jalur-pejalan-kaki", name: "Jalur pejalan kaki" },
    ],
    characteristics: {
      title: "Karakteristik Objek Wisata",
      items: [
        { label: "Jenis", value: "taman rekreasi alam" },
        { label: "Aktivitas", value: "jalan kaki, piknik, menikmati taman" },
        { label: "Medan", value: "jalur datar dan tanah berbatu" },
      ],
      note: "Akses kursi roda terbatas pada area masuk. Hubungi pengelola untuk kebutuhan kunjungan.",
    },
    crowd: {
      visitorCount: 24,
      capacity: 200,
      level: "SEPI",
      updatedAt: new Date(now - 10 * 60_000).toISOString(),
    },
    location: {
      address: "Jl. Lembah No. 12, Desa Aruna, Kecamatan Aruna, Kabupaten ABC",
      shortAddress: "Jl. Lembah No. 12, Desa Aruna, Kabupaten ABC",
      lat: -7.24512,
      lng: 110.38524,
    },
  };
}

/* ---------- Publik ---------- */

export function getMockDestinationDetail(destination: PublicDestination, now = Date.now()): PublicDestinationDetail {
  const seed = hash(destination.id);

  const detail: PublicDestinationDetail = {
    ...destination,
    description: DESCRIPTION[destination.category.id](destination),
    photos: buildPhotos(destination),
    visit: buildVisit(destination, seed),
    facilities: buildFacilities(destination),
    characteristics: buildCharacteristics(destination, seed),
    crowd: buildCrowd(destination, seed, now),
    location: buildLocation(destination, seed),
    reviewSummary: { average: destination.rating, count: destination.reviewCount },
    ...featuredOverrides(destination.slug, now),
  };

  const hours = HOURS_OVERRIDES[destination.slug];
  return hours ? { ...detail, visit: { ...detail.visit, ...hours } } : detail;
}
