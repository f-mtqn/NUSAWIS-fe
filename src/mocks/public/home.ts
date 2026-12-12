/**
 * Data contoh (fiktif) khusus Beranda publik: hero, promo, label strip kategori,
 * dan status keramaian. Data destinasi dibaca dari ./destinations (satu sumber).
 * HANYA diimpor oleh service layer (src/services/public).
 */
import type { CrowdLevel, HeroContent, HeroPromo, PublicCategory, PublicCategoryId } from "@/types/public";
import { MOCK_PUBLIC_CATEGORIES } from "./destinations";

export const HERO_IMAGE = "/assets/bg-1.jpg";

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

/**
 * Label strip kategori Beranda. Hanya "Jasa Pemandu" yang ditampilkan berbeda
 * ("Pemandu Wisata", sesuai desain Beranda); filter & kartu memakai nama asli.
 */
const STRIP_LABEL: Partial<Record<PublicCategoryId, string>> = {
  "jasa-pemandu": "Pemandu Wisata",
};

export const MOCK_HOME_CATEGORIES: PublicCategory[] = MOCK_PUBLIC_CATEGORIES.map((c) => ({
  ...c,
  name: STRIP_LABEL[c.id] ?? c.name,
}));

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
