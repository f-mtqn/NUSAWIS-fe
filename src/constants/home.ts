/**
 * Teks tampilan Beranda (copy UI, bukan data wisata). Gambar dari /public/assets.
 */
import type { HeroContent, HeroPromo } from "@/types/public";

const HERO_IMAGE = "/assets/bg-1.jpg";

export const HOME_HERO: HeroContent = {
  badge: "Pesona Wisata & Budaya Nusantara",
  titleLines: ["Temukan tujuan.", "Rencanakan kunjungan."],
  subtitle:
    "Jelajahi wisata, kuliner, dan akomodasi lokal. Lihat informasi tempat serta tingkat keramaian sebelum berangkat.",
  imageUrl: HERO_IMAGE,
  imageAlt: "Gapura candi bentar berbata merah dengan bunga bugenvil di latar depan",
};

export const HOME_PROMO: HeroPromo = {
  title: "Rekomendasi Wisata",
  description: "Temukan destinasi pilihan berdasarkan rating dan tingkat keramaian.",
  imageUrl: HERO_IMAGE,
  imageAlt: "Gapura candi bentar",
  href: "/rekomendasi",
  ctaLabel: "Lihat",
};
