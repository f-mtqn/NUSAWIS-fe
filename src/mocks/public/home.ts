/**
 * Data contoh (fiktif) untuk Beranda publik.
 * HANYA diimpor oleh service layer (src/services/public). Komponen UI tidak boleh
 * mengimpor file ini secara langsung.
 *
 * Konsistensi dengan area admin:
 * - id & nama kategori diambil dari data dasar admin (MASTER_CATEGORY_SEED);
 *   hanya label publik yang boleh berbeda (mis. "Jasa Pemandu" → "Pemandu Wisata").
 * - Kecamatan Aruna & Seroja diambil dari MASTER_DISTRICT_SEED.
 * - Taman Lembah Aruna, Danau Seroja, dan Warung Rasa Desa memakai id yang sama
 *   dengan Kelola Destinasi. Pondok Teduh, Bukit Cakrawala, Kedai Pagi Aruna, dan
 *   Kec. Lestari hanya ada di data publik agar jumlah di admin tidak berubah.
 */
import type {
  CrowdLevel,
  DestinationCardItem,
  HeroContent,
  HeroPromo,
  PublicCategory,
  PublicCategoryId,
  PublicDistrict,
} from "@/types/public";
import { getMockDestinationStore, MOCK_WARUNG_RASA_DESA_NAME } from "../admin/destinations";
import { MASTER_CATEGORY_SEED, MASTER_DISTRICT_SEED } from "../admin/master-data";

/* ---------- Referensi bersama ---------- */

/** Label publik yang berbeda dari nama kategori di admin. */
const PUBLIC_CATEGORY_LABEL: Partial<Record<PublicCategoryId, string>> = {
  "jasa-pemandu": "Pemandu Wisata",
};

export const MOCK_PUBLIC_CATEGORIES: PublicCategory[] = MASTER_CATEGORY_SEED.map(({ id, name }) => ({
  id: id as PublicCategoryId,
  name: PUBLIC_CATEGORY_LABEL[id as PublicCategoryId] ?? name,
}));

const category = (id: PublicCategoryId) => MOCK_PUBLIC_CATEGORIES.find((c) => c.id === id)!;

/** Kecamatan publik = data dasar admin + Lestari (khusus data contoh publik). */
const PUBLIC_DISTRICTS: PublicDistrict[] = [
  ...MASTER_DISTRICT_SEED.map(({ id, name }) => ({ id, name })),
  { id: "lestari", name: "Lestari" },
];

const district = (id: string) => PUBLIC_DISTRICTS.find((d) => d.id === id)!;

/** id Warung Rasa Desa dibangkitkan generator admin, jadi dicari berdasarkan nama. */
function warungRasaDesaId() {
  return getMockDestinationStore().find((d) => d.name === MOCK_WARUNG_RASA_DESA_NAME)?.id ?? "pub-warung-rasa-desa";
}

/* ---------- Gambar ---------- */

const unsplash = (photoId: string) => `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&q=80`;

export const HERO_IMAGE = "/assets/bg-1.jpg";

/* ---------- Hero & promo ---------- */

export const MOCK_HERO: HeroContent = {
  badge: "Pesona Wisata & Budaya Nusantara",
  titleLines: ["Temukan tujuan.", "Rencanakan kunjungan."],
  subtitle:
    "Jelajahi wisata, kuliner, dan akomodasi lokal. Lihat informasi tempat serta tingkat keramaian sebelum berangkat.",
  imageUrl: HERO_IMAGE,
  imageAlt: "Gapura candi bentar berbata merah dengan bunga bugenvil di latar depan",
};

export const MOCK_PROMO: HeroPromo = {
  title: "3-Day ABC Adventure",
  description: "Tiga hari menjelajah alam, budaya, dan kuliner khas Kabupaten ABC.",
  imageUrl: HERO_IMAGE,
  imageAlt: "Gapura candi bentar di Kabupaten ABC",
  href: "/rekomendasi",
  ctaLabel: "Go now",
};

/* ---------- Rekomendasi populer ---------- */

type CardSeed = Omit<DestinationCardItem, "id" | "category" | "district"> & {
  id: string | (() => string);
  categoryId: PublicCategoryId;
  districtId: string;
};

const POPULAR_SEED: CardSeed[] = [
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
    imageUrl: unsplash("1555400038-63f5ba517a47"),
    imageAlt: "Lembah hijau dengan sawah berundak dan pohon kelapa",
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
    imageUrl: unsplash("1537996194471-e657df975ab4"),
    imageAlt: "Pura bertingkat di tepi danau yang tenang",
  },
  {
    id: warungRasaDesaId,
    slug: "warung-rasa-desa",
    name: "Warung Rasa Desa",
    categoryId: "kuliner",
    districtId: "aruna",
    rating: 4.4,
    reviewCount: 19,
    price: { min: 20_000, max: 45_000 },
    crowdLevel: "RAMAI",
    imageUrl: unsplash("1512058564366-18510be2db19"),
    imageAlt: "Sepiring nasi goreng dengan irisan jeruk nipis",
  },
  {
    id: "pub-pondok-teduh",
    slug: "pondok-teduh",
    name: "Pondok Teduh",
    categoryId: "akomodasi",
    districtId: "seroja",
    rating: 4.7,
    reviewCount: 16,
    price: { min: 180_000, max: 320_000 },
    crowdLevel: "SEPI",
    imageUrl: unsplash("1449158743715-0a90ebb6d2d8"),
    imageAlt: "Pondok kayu di tengah hutan pinus",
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
    imageUrl: unsplash("1506905925346-21bda4d32df4"),
    imageAlt: "Puncak bukit di atas lautan awan saat matahari terbit",
  },
  {
    id: "pub-kedai-pagi-aruna",
    slug: "kedai-pagi-aruna",
    name: "Kedai Pagi Aruna",
    categoryId: "kuliner",
    districtId: "aruna",
    rating: 4.3,
    reviewCount: 12,
    price: { min: 15_000, max: 30_000 },
    crowdLevel: "RAMAI",
    imageUrl: unsplash("1509042239860-f550ce710b93"),
    imageAlt: "Beberapa cangkir kopi latte di atas meja kayu",
  },
];

export function buildMockPopular(): DestinationCardItem[] {
  return POPULAR_SEED.map(({ id, categoryId, districtId, ...rest }) => ({
    ...rest,
    id: typeof id === "function" ? id() : id,
    category: category(categoryId),
    district: district(districtId),
  }));
}

/* ---------- Tingkat keramaian ---------- */

/** Usia data dalam menit; service mengubahnya menjadi timestamp saat request. */
export const MOCK_CROWD_SEED: {
  slug: string;
  visitorCount: number;
  crowdLevel: CrowdLevel;
  minutesAgo: number;
}[] = [
  { slug: "taman-lembah-aruna", visitorCount: 24, crowdLevel: "SEPI", minutesAgo: 10 },
  { slug: "danau-seroja", visitorCount: 84, crowdLevel: "SEDANG", minutesAgo: 15 },
  { slug: "warung-rasa-desa", visitorCount: 173, crowdLevel: "RAMAI", minutesAgo: 10 },
];
