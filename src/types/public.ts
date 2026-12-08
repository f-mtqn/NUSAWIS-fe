/**
 * Kontrak data situs publik (wisatawan). Dipakai oleh service layer
 * (src/services/public) dan komponen presentasional (src/components/public).
 */
import type { CrowdLevel } from "./admin";

export type { CrowdLevel };

/** id kategori sama dengan data dasar admin (MASTER_CATEGORY_SEED). */
export type PublicCategoryId =
  | "objek-wisata"
  | "kuliner"
  | "akomodasi"
  | "transportasi"
  | "jasa-pemandu"
  | "kegiatan-layanan";

export interface PublicCategory {
  id: PublicCategoryId;
  /** Label tampilan publik (boleh berbeda dari nama di admin, mis. "Pemandu Wisata"). */
  name: string;
}

export interface PublicDistrict {
  id: string;
  name: string;
}

/** Rentang harga dalam Rupiah (bilangan bulat). */
export interface PriceRange {
  min: number;
  max: number;
}

export interface DestinationCardItem {
  id: string;
  slug: string;
  name: string;
  category: PublicCategory;
  district: PublicDistrict;
  /** 0–5, satu desimal */
  rating: number;
  reviewCount: number;
  price: PriceRange;
  crowdLevel: CrowdLevel;
  /** Kosong → komponen menampilkan gambar cadangan. */
  imageUrl?: string;
  imageAlt: string;
}

export interface CrowdStatusItem {
  destinationId: string;
  slug: string;
  name: string;
  visitorCount: number;
  crowdLevel: CrowdLevel;
  /** ISO 8601 */
  updatedAt: string;
}

export interface HeroContent {
  badge: string;
  /** Tiap elemen ditampilkan sebagai satu baris judul. */
  titleLines: string[];
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
}

export interface HeroPromo {
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
  ctaLabel: string;
}

export interface HomeData {
  hero: HeroContent;
  promo: HeroPromo;
  categories: PublicCategory[];
  popular: DestinationCardItem[];
  crowd: CrowdStatusItem[];
  /** Waktu data dibuat (ISO); acuan teks relatif "Diperbarui 10 menit lalu". */
  generatedAt: string;
}
