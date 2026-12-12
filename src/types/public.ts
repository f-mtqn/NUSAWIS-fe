/**
 * Kontrak data situs publik (wisatawan). Dipakai oleh service layer
 * (src/services/public) dan komponen presentasional (src/components/public).
 */
import type { CrowdLevel, Paginated } from "./admin";

export type { CrowdLevel, Paginated };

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

/* ---------- Jelajahi (pencarian & filter) ---------- */

export interface PublicFacility {
  id: string;
  name: string;
}

/** Destinasi publik lengkap (sumber data kartu, pencarian, dan filter). */
export interface PublicDestination extends DestinationCardItem {
  /** id fasilitas dari data dasar admin (parkir, toilet, musala, akses-kursi-roda, ...) */
  facilityIds: string[];
  /** Kata kunci tambahan untuk pencarian teks */
  keywords: string[];
}

export type MinRating = 4 | 4.5;

/** Filter Jelajahi. Array kosong / undefined = tanpa batasan. */
export interface ExploreFilters {
  search?: string;
  categoryIds: PublicCategoryId[];
  districtId?: string;
  /** Batas harga terendah destinasi (Rp). undefined = "Semua harga". */
  maxPrice?: number;
  facilityIds: string[];
  crowdLevels: CrowdLevel[];
  minRating?: MinRating;
}

export interface ExploreQuery extends ExploreFilters {
  page: number;
  pageSize: number;
}

export interface ExploreResult extends Paginated<DestinationCardItem> {
  /** Filter yang benar-benar diterapkan (sudah divalidasi), untuk ringkasan & chip. */
  filters: ExploreFilters;
}

export interface PriceScale {
  min: number;
  max: number;
  step: number;
}

export interface ExploreFilterOptions {
  categories: PublicCategory[];
  districts: PublicDistrict[];
  facilities: PublicFacility[];
  price: PriceScale;
  ratings: { value: MinRating; label: string }[];
}

/* ---------- Detail destinasi ---------- */

/** Rating satu ulasan. Nilai integer 1–5 agar rata-rata mudah dihitung ulang. */
export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export interface PublicReview {
  id: string;
  destinationId: string;
  authorName: string;
  rating: ReviewRating;
  comment: string;
  /** ISO 8601 */
  createdAt: string;
}

export interface ReviewSummary {
  /** 0–5, satu desimal; 0 bila belum ada ulasan. */
  average: number;
  count: number;
}

export interface DestinationReviewsData {
  summary: ReviewSummary;
  items: PublicReview[];
}

export interface DestinationRatingInput {
  rating: ReviewRating;
  comment: string;
}

/** Pengunjung yang sedang melihat halaman (mock sesi; nanti dari auth). */
export interface PublicViewer {
  id: string;
  name: string;
}

export interface DestinationPhoto {
  url: string;
  alt: string;
}

export interface DestinationContact {
  /** Nomor tampilan bermasker, mis. "08xx-xxxx-0101". */
  phone: string;
  email: string;
}

export interface DestinationVisitInfo {
  /** "Setiap hari" */
  days: string;
  /** "08.00" */
  open: string;
  /** "17.00" */
  close: string;
  price: PriceRange;
  /** "per orang" | "per malam" | "per porsi" */
  priceUnit: string;
  /** Rincian opsional, mis. Anak/Dewasa. */
  priceBreakdown: { label: string; price: number }[];
  contact: DestinationContact;
}

export interface DestinationCharacteristic {
  label: string;
  value: string;
}

export interface DestinationCharacteristics {
  /** "Karakteristik Objek Wisata" (mengikuti kategori). */
  title: string;
  items: DestinationCharacteristic[];
  /** Catatan aksesibilitas / kunjungan. */
  note?: string;
}

export interface DestinationCrowdSnapshot {
  visitorCount: number;
  capacity: number;
  level: CrowdLevel;
  /** ISO 8601 */
  updatedAt: string;
}

export interface DestinationLocation {
  /** Alamat lengkap (sidebar). */
  address: string;
  /** Alamat ringkas (header). */
  shortAddress: string;
  lat: number;
  lng: number;
}

/** Destinasi publik lengkap untuk halaman detail. */
export interface PublicDestinationDetail extends PublicDestination {
  description: string;
  /** Urutan foto: indeks 0 = gambar utama. */
  photos: DestinationPhoto[];
  visit: DestinationVisitInfo;
  /** Fasilitas yang sudah diresolusi menjadi label (bukan hanya id). */
  facilities: PublicFacility[];
  characteristics: DestinationCharacteristics;
  /** Tidak tersedia → kartu keramaian menampilkan empty state. */
  crowd?: DestinationCrowdSnapshot;
  location: DestinationLocation;
  reviewSummary: ReviewSummary;
}
