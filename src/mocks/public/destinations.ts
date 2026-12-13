/**
 * Data contoh (fiktif) destinasi publik: SATU sumber untuk Beranda, Jelajahi,
 * dan halaman detail. HANYA diimpor oleh service layer (src/services/public)
 * dan mock publik lain. Komponen UI menerima data lewat props.
 *
 * Konsistensi dengan area admin:
 * - id & nama kategori/fasilitas diambil dari data dasar admin (MASTER_*_SEED).
 * - Kecamatan Aruna/Seroja/Puspa dari MASTER_DISTRICT_SEED; Lestari khusus data publik.
 * - Taman Lembah Aruna, Danau Seroja, dan Warung Rasa Desa memakai id yang sama
 *   dengan Kelola Destinasi. Destinasi lain hanya ada di data publik sehingga
 *   jumlah di admin tidak berubah.
 *
 * 66 destinasi = 12 destinasi desain + 54 bangkitan deterministik (seed tetap),
 * dengan sebaran kategori 24/15/9/5/3/4 (setengah dari sebaran admin).
 */
import type {
  CrowdLevel,
  PriceRange,
  PublicCategory,
  PublicCategoryId,
  PublicDestination,
  PublicDistrict,
  PublicFacility,
} from "@/types/public";
import { getMockDestinationStore, MOCK_WARUNG_RASA_DESA_NAME } from "../admin/destinations";
import { MASTER_CATEGORY_SEED, MASTER_DISTRICT_SEED, MASTER_FACILITY_SEED } from "../admin/master-data";

/* ---------- Referensi bersama ---------- */

export const MOCK_PUBLIC_CATEGORIES: PublicCategory[] = MASTER_CATEGORY_SEED.map(({ id, name }) => ({
  id: id as PublicCategoryId,
  name,
}));

export const MOCK_PUBLIC_DISTRICTS: PublicDistrict[] = [
  ...MASTER_DISTRICT_SEED.map(({ id, name }) => ({ id, name })),
  { id: "lestari", name: "Lestari" },
];

export const MOCK_PUBLIC_FACILITIES: PublicFacility[] = MASTER_FACILITY_SEED.map(({ id, name }) => ({ id, name }));

/** Fasilitas yang ditawarkan di panel filter Jelajahi (sesuai desain). */
export const MOCK_FILTER_FACILITY_IDS = ["parkir", "toilet", "musala", "akses-kursi-roda"];

const category = (id: PublicCategoryId) => MOCK_PUBLIC_CATEGORIES.find((c) => c.id === id)!;
const district = (id: string) => MOCK_PUBLIC_DISTRICTS.find((d) => d.id === id)!;

/* ---------- Foto (Unsplash, sudah diperiksa) ---------- */

const unsplash = (photoId: string) => `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&q=80`;

type Photo = { url: string; alt: string };
const photo = (id: string, alt: string): Photo => ({ url: unsplash(id), alt });

const PHOTO_POOL: Record<PublicCategoryId, Photo[]> = {
  "objek-wisata": [
    photo("1555400038-63f5ba517a47", "Lembah hijau dengan sawah berundak dan pohon kelapa"),
    photo("1537996194471-e657df975ab4", "Pura bertingkat di tepi danau yang tenang"),
    photo("1506905925346-21bda4d32df4", "Puncak bukit di atas lautan awan saat matahari terbit"),
    photo("1518548419970-58e3b4079ab2", "Pura di atas batu karang tepi laut saat senja"),
    photo("1469474968028-56623f02e42e", "Lembah berkabut dengan perbukitan hijau"),
    photo("1433086966358-54859d0ed716", "Air terjun tinggi di antara tebing hijau dengan jembatan batu"),
    photo("1500534314209-a25ddb2bd429", "Barisan perbukitan berlapis kabut saat senja"),
  ],
  kuliner: [
    photo("1512058564366-18510be2db19", "Sepiring nasi goreng dengan irisan jeruk nipis"),
    photo("1509042239860-f550ce710b93", "Beberapa cangkir kopi latte di atas meja kayu"),
    photo("1504674900247-0877df9cc836", "Hidangan daging dan sayuran segar dalam beberapa piring"),
    photo("1546069901-ba9599a7e63c", "Semangkuk salad dengan ikan panggang dan sayuran"),
    photo("1555939594-58d7cb561ad1", "Sate dan daging panggang di atas papan kayu"),
    photo("1569058242253-92a9c755a0ec", "Ayam goreng di atas daun pisang dengan cabai"),
    photo("1559339352-11d035aa65de", "Teras rumah makan tepi laut dengan meja dan kursi"),
    photo("1547592180-85f173990554", "Piring berisi nasi, sayuran, dan lauk sehat"),
  ],
  akomodasi: [
    photo("1449158743715-0a90ebb6d2d8", "Pondok kayu di tengah hutan pinus"),
    photo("1566073771259-6a8506099945", "Kolam renang penginapan dengan kursi santai"),
    photo("1582719478250-c89cae4dc85b", "Kamar penginapan dengan tempat tidur dan jendela besar"),
    photo("1520250497591-112f2f40a3f4", "Kolam renang resor tropis dengan pondok beratap jerami"),
  ],
  transportasi: [
    photo("1544620347-c4fd4a3d5957", "Bus wisata berhenti di jalan pegunungan"),
    photo("1570125909232-eb263c188f7e", "Bus tingkat berwarna biru di jalan raya"),
    photo("1449965408869-eaa3f722e40d", "Pengemudi memegang setir mobil saat berkendara"),
  ],
  "jasa-pemandu": [
    photo("1501555088652-021faa106b9b", "Wisatawan berjalan di padang rumput lembah pegunungan"),
    photo("1551632811-561732d1e306", "Dua pendaki menyusuri jalur menuju pegunungan bersalju"),
    photo("1504609773096-104ff2c73ba4", "Peta, kamera, dan perlengkapan perjalanan di atas meja"),
  ],
  "kegiatan-layanan": [
    photo("1544551763-46a013bb70d5", "Penyelam di antara kawanan ikan di bawah laut"),
    photo("1502680390469-be75c86b636f", "Peselancar di dalam gulungan ombak"),
  ],
};

const poolPhoto = (categoryId: PublicCategoryId, index: number) => PHOTO_POOL[categoryId][index % PHOTO_POOL[categoryId].length];

/**
 * Tiga foto galeri untuk halaman detail. Memakai kolam foto kategori yang sama
 * (sudah diperiksa), lalu kategori lain bila kolamnya kurang dari tiga foto.
 */
export function getMockGalleryPhotos(categoryId: PublicCategoryId, coverUrl?: string): { url: string; alt: string }[] {
  const candidates = [...PHOTO_POOL[categoryId], ...PHOTO_POOL["objek-wisata"], ...PHOTO_POOL.akomodasi, ...PHOTO_POOL.kuliner];
  const seen = new Set(coverUrl ? [coverUrl] : []);
  const photos: { url: string; alt: string }[] = [];
  for (const photo of candidates) {
    if (seen.has(photo.url)) continue;
    seen.add(photo.url);
    photos.push({ ...photo });
    if (photos.length === 3) break;
  }
  return photos;
}

/* ---------- 6 destinasi desain ---------- */

/** id Warung Rasa Desa dibangkitkan generator admin, jadi dicari berdasarkan nama. */
function warungRasaDesaId() {
  return getMockDestinationStore().find((d) => d.name === MOCK_WARUNG_RASA_DESA_NAME)?.id ?? "pub-warung-rasa-desa";
}

type Seed = {
  id: string | (() => string);
  slug: string;
  name: string;
  categoryId: PublicCategoryId;
  districtId: string;
  rating: number;
  reviewCount: number;
  price: PriceRange;
  crowdLevel: CrowdLevel;
  photo: Photo;
  facilityIds: string[];
  keywords: string[];
};

const FEATURED_SEED: Seed[] = [
  {
    id: "dst-001",
    slug: "taman-lembah-aruna",
    name: "Taman Lembah Aruna",
    categoryId: "objek-wisata",
    districtId: "aruna",
    rating: 4.6,
    reviewCount: 28,
    price: { min: 15_000, max: 25_000 },
    crowdLevel: "SEPI",
    photo: PHOTO_POOL["objek-wisata"][0],
    facilityIds: ["parkir", "toilet", "musala", "akses-kursi-roda", "tempat-sampah"],
    keywords: ["taman", "lembah", "sawah", "alam"],
  },
  {
    id: "dst-018",
    slug: "danau-seroja",
    name: "Danau Seroja",
    categoryId: "objek-wisata",
    districtId: "seroja",
    rating: 4.5,
    reviewCount: 24,
    price: { min: 10_000, max: 20_000 },
    crowdLevel: "SEDANG",
    photo: PHOTO_POOL["objek-wisata"][1],
    facilityIds: ["parkir", "toilet", "tempat-sampah"],
    keywords: ["danau", "pura", "perahu", "alam"],
  },
  {
    id: warungRasaDesaId,
    slug: "warung-rasa-desa",
    name: "Warung Rasa Desa",
    categoryId: "kuliner",
    districtId: "aruna",
    rating: 4.4,
    reviewCount: 18,
    price: { min: 20_000, max: 45_000 },
    crowdLevel: "RAMAI",
    photo: PHOTO_POOL.kuliner[0],
    facilityIds: ["parkir", "toilet", "musala"],
    keywords: ["warung", "nasi goreng", "masakan rumahan", "makan"],
  },
  {
    id: "pub-pondok-teduh",
    slug: "pondok-teduh",
    name: "Pondok Teduh",
    categoryId: "akomodasi",
    districtId: "seroja",
    rating: 4.7,
    reviewCount: 16,
    price: { min: 180_000, max: 300_000 },
    crowdLevel: "SEPI",
    photo: PHOTO_POOL.akomodasi[0],
    facilityIds: ["parkir", "toilet", "musala", "wifi"],
    keywords: ["pondok", "penginapan", "homestay", "menginap"],
  },
  {
    id: "pub-bukit-cakrawala",
    slug: "bukit-cakrawala",
    name: "Bukit Cakrawala",
    categoryId: "objek-wisata",
    districtId: "lestari",
    rating: 4.5,
    reviewCount: 22,
    price: { min: 10_000, max: 25_000 },
    crowdLevel: "SEDANG",
    photo: PHOTO_POOL["objek-wisata"][2],
    facilityIds: ["parkir", "toilet"],
    keywords: ["bukit", "matahari terbit", "lautan awan", "alam"],
  },
  {
    id: "pub-kedai-pagi-aruna",
    slug: "kedai-pagi-aruna",
    name: "Kedai Pagi Aruna",
    categoryId: "kuliner",
    districtId: "aruna",
    rating: 4.3,
    reviewCount: 12,
    price: { min: 15_000, max: 35_000 },
    crowdLevel: "RAMAI",
    photo: PHOTO_POOL.kuliner[1],
    facilityIds: ["toilet", "akses-kursi-roda", "wifi"],
    keywords: ["kedai", "kopi", "sarapan", "makan"],
  },
];

/**
 * Destinasi tambahan dari desain Detail Wisata. Sengaja TIDAK masuk
 * MOCK_FEATURED_SLUGS agar susunan Beranda dan halaman 1 Jelajahi tidak berubah.
 */
const EXTRA_SEED: Seed[] = [
  {
    id: "pub-wisma-aruna",
    slug: "wisma-aruna",
    name: "Wisma Aruna",
    categoryId: "akomodasi",
    districtId: "aruna",
    rating: 4.3,
    reviewCount: 17,
    price: { min: 150_000, max: 240_000 },
    crowdLevel: "RAMAI",
    photo: PHOTO_POOL.akomodasi[3],
    facilityIds: ["parkir", "toilet", "musala", "wifi"],
    keywords: ["wisma", "penginapan", "menginap", "homestay"],
  },
  {
    id: "pub-kebun-wana-asri",
    slug: "kebun-wana-asri",
    name: "Kebun Wana Asri",
    categoryId: "objek-wisata",
    districtId: "lestari",
    rating: 4.4,
    reviewCount: 15,
    price: { min: 12_000, max: 20_000 },
    crowdLevel: "SEPI",
    photo: PHOTO_POOL["objek-wisata"][4],
    facilityIds: ["parkir", "toilet", "tempat-sampah"],
    keywords: ["kebun", "taman", "alam", "asri"],
  },
  {
    id: "pub-lokakarya-anyaman",
    slug: "lokakarya-anyaman",
    name: "Lokakarya Anyaman",
    categoryId: "kegiatan-layanan",
    districtId: "seroja",
    rating: 4.6,
    reviewCount: 20,
    price: { min: 40_000, max: 75_000 },
    crowdLevel: "RAMAI",
    photo: PHOTO_POOL["jasa-pemandu"][2],
    facilityIds: ["parkir", "toilet", "musala"],
    keywords: ["lokakarya", "anyaman", "kerajinan", "kelas", "budaya"],
  },
  {
    id: "pub-angkutan-jelajah-abc",
    slug: "angkutan-jelajah-abc",
    name: "Angkutan Jelajah ABC",
    categoryId: "transportasi",
    districtId: "aruna",
    rating: 4.2,
    reviewCount: 10,
    price: { min: 50_000, max: 150_000 },
    crowdLevel: "SEPI",
    photo: PHOTO_POOL.transportasi[0],
    facilityIds: [],
    keywords: ["angkutan", "transportasi", "shuttle", "antar jemput"],
  },
  {
    id: "pub-pemandu-sahabat-alam",
    slug: "pemandu-sahabat-alam",
    name: "Pemandu Sahabat Alam",
    categoryId: "jasa-pemandu",
    districtId: "lestari",
    rating: 4.8,
    reviewCount: 14,
    price: { min: 100_000, max: 250_000 },
    crowdLevel: "SEDANG",
    photo: PHOTO_POOL["jasa-pemandu"][0],
    facilityIds: [],
    keywords: ["pemandu", "guide", "tur", "alam", "lestari"],
  },
  {
    id: "pub-dapur-seroja",
    slug: "dapur-seroja",
    name: "Dapur Seroja",
    categoryId: "kuliner",
    districtId: "seroja",
    rating: 4.5,
    reviewCount: 21,
    price: { min: 25_000, max: 50_000 },
    crowdLevel: "SEDANG",
    photo: PHOTO_POOL.kuliner[3],
    facilityIds: ["parkir", "toilet", "musala"],
    keywords: ["dapur", "masakan rumahan", "kuliner", "seroja", "makan"],
  },
];

/** Slug 6 destinasi desain, berurutan seperti di Beranda & halaman 1 Jelajahi. */
export const MOCK_FEATURED_SLUGS = FEATURED_SEED.map((s) => s.slug);

/* ---------- Generator deterministik ---------- */

/** PRNG kecil (mulberry32) agar hasil selalu sama di setiap render. */
function createRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const pick = <T,>(list: readonly T[], random: Random) => list[Math.floor(random() * list.length)];
const between = (min: number, max: number, step: number, random: Random) =>
  min + Math.floor(random() * (Math.floor((max - min) / step) + 1)) * step;

/** Jumlah destinasi bangkitan per kategori (total 54; + 6 desain = 24/15/9/5/3/4). */
const GENERATED_COUNTS: Record<PublicCategoryId, number> = {
  "objek-wisata": 21,
  kuliner: 13,
  akomodasi: 8,
  transportasi: 5,
  "jasa-pemandu": 3,
  "kegiatan-layanan": 4,
};

const CATEGORY_PROFILE: Record<
  PublicCategoryId,
  {
    prefixes: string[];
    /** [min terendah, min tertinggi] dan [selisih min..max] harga, kelipatan step */
    minPrice: [number, number];
    spread: [number, number];
    step: number;
    keywords: string[];
  }
> = {
  "objek-wisata": {
    prefixes: ["Air Terjun", "Pantai", "Bukit", "Taman", "Goa", "Desa Wisata", "Telaga", "Kebun", "Curug", "Puncak"],
    minPrice: [0, 30_000],
    spread: [0, 25_000],
    step: 5_000,
    keywords: ["wisata", "alam", "rekreasi"],
  },
  kuliner: {
    prefixes: ["Warung", "Kedai", "Rumah Makan", "Dapur", "Kopi", "Sate", "Bakso"],
    minPrice: [10_000, 40_000],
    spread: [10_000, 50_000],
    step: 5_000,
    keywords: ["kuliner", "makan", "minum"],
  },
  akomodasi: {
    prefixes: ["Homestay", "Wisma", "Penginapan", "Villa", "Pondok"],
    minPrice: [150_000, 550_000],
    spread: [50_000, 300_000],
    step: 10_000,
    keywords: ["penginapan", "menginap", "hotel", "homestay"],
  },
  transportasi: {
    prefixes: ["Angkutan", "Rental Motor", "Shuttle", "Ojek Wisata", "Sewa Mobil"],
    minPrice: [20_000, 150_000],
    spread: [20_000, 150_000],
    step: 5_000,
    keywords: ["transportasi", "angkutan", "sewa", "kendaraan"],
  },
  "jasa-pemandu": {
    prefixes: ["Pemandu", "Jelajah", "Trip"],
    minPrice: [100_000, 300_000],
    spread: [50_000, 200_000],
    step: 25_000,
    keywords: ["pemandu", "guide", "tur", "jasa pemandu"],
  },
  "kegiatan-layanan": {
    prefixes: ["Arung Jeram", "Kelas Membatik", "Snorkeling", "Sepeda Desa", "Camping"],
    minPrice: [50_000, 250_000],
    spread: [25_000, 150_000],
    step: 25_000,
    keywords: ["kegiatan", "aktivitas", "layanan wisata"],
  },
};

const NAME_WORDS = [
  "Embun", "Senja", "Pelangi", "Mentari", "Kencana", "Sejuk", "Asri", "Bayu", "Tirta", "Wangi", "Permai",
  "Indah", "Sari", "Cemara", "Kenanga", "Melati", "Nirwana", "Harmoni", "Segara", "Giri", "Bulan", "Bintang",
];

const CROWD_LEVELS: CrowdLevel[] = ["SEPI", "SEPI", "SEDANG", "SEDANG", "RAMAI"];

/** Peluang tiap fasilitas dimiliki destinasi bangkitan. */
const FACILITY_CHANCE: Record<string, number> = {
  parkir: 0.85,
  toilet: 0.8,
  musala: 0.55,
  "akses-kursi-roda": 0.3,
  "tempat-sampah": 0.75,
  wifi: 0.35,
};

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function generateSeeds(): Seed[] {
  const random = createRandom(20261208);
  const usedNames = new Set(FEATURED_SEED.map((s) => s.name));
  const seeds: Seed[] = [];
  let serial = 1;

  for (const categoryId of Object.keys(GENERATED_COUNTS) as PublicCategoryId[]) {
    const profile = CATEGORY_PROFILE[categoryId];
    for (let i = 0; i < GENERATED_COUNTS[categoryId]; i++) {
      let name = "";
      do {
        name = `${pick(profile.prefixes, random)} ${pick(NAME_WORDS, random)}`;
      } while (usedNames.has(name));
      usedNames.add(name);

      const min = between(profile.minPrice[0], profile.minPrice[1], profile.step, random);
      const free = categoryId === "objek-wisata" && min === 0 && random() < 0.5;
      const max = free ? 0 : Math.max(min + between(profile.spread[0], profile.spread[1], profile.step, random), profile.step);
      const dist = pick(MOCK_PUBLIC_DISTRICTS, random);

      seeds.push({
        id: `pub-${String(serial++).padStart(3, "0")}`,
        slug: slugify(name),
        name,
        categoryId,
        districtId: dist.id,
        rating: Math.round((3.8 + random() * 1.1) * 10) / 10,
        reviewCount: 3 + Math.floor(random() * 78),
        price: { min, max },
        crowdLevel: pick(CROWD_LEVELS, random),
        photo: poolPhoto(categoryId, i + 2),
        facilityIds: MOCK_PUBLIC_FACILITIES.filter((f) => random() < (FACILITY_CHANCE[f.id] ?? 0.5)).map((f) => f.id),
        keywords: [...profile.keywords, dist.name.toLowerCase()],
      });
    }
  }
  return seeds;
}

function toDestination(seed: Seed): PublicDestination {
  const { id, categoryId, districtId, photo: img, ...rest } = seed;
  return {
    ...rest,
    id: typeof id === "function" ? id() : id,
    category: category(categoryId),
    district: district(districtId),
    imageUrl: img.url,
    imageAlt: img.alt,
  };
}

/* ---------- "Database" (hanya-baca) ---------- */

const globalStore = globalThis as typeof globalThis & { __nusawisMockPublicDestinations?: PublicDestination[] };

/**
 * 66 destinasi publik. Urutan bawaan: 6 destinasi desain Beranda lebih dulu,
 * lalu rating tertinggi (sesuai "Rekomendasi Populer" & halaman 1 Jelajahi).
 */
export function getMockPublicDestinations(): PublicDestination[] {
  globalStore.__nusawisMockPublicDestinations ??= [
    ...FEATURED_SEED.map(toDestination),
    ...[...EXTRA_SEED, ...generateSeeds()]
      .map(toDestination)
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name, "id")),
  ];
  return globalStore.__nusawisMockPublicDestinations;
}
