/**
 * Kontrak data situs publik (wisatawan). Dipakai oleh service layer
 * (src/services/public) dan komponen presentasional (src/components/public).
 */
import type { CrowdLevel, Paginated } from "./admin";

export type { CrowdLevel, Paginated };

/** id kategori publik = `categories.slug` dari backend. */
export type PublicCategoryId = string;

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
  /** null = data keramaian belum ada / lebih tua dari 6 jam (backend). */
  crowdLevel: CrowdLevel | null;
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
  /** Bentuk ringkas nama fasilitas (parkir, toilet, spot-foto, ...) */
  facilityIds: string[];
  /** Kata kunci tambahan untuk pencarian teks */
  keywords: string[];
}

export type MinRating = 4 | 4.5;

/** Filter Jelajahi. Array kosong / undefined = tanpa batasan. */
/** Urutan & pengelompokan hasil = parameter `sort` / `group_by` backend (SDD 7.2). */
export type ExploreSort = "relevance" | "name" | "price_asc" | "price_desc" | "rating" | "updated";
export type ExploreGroup = "category" | "district";

export interface ExploreFilters {
  search?: string;
  /** Satu saja: backend hanya menerima satu kategori */
  categoryId?: PublicCategoryId;
  districtId?: string;
  /** Batas harga terendah destinasi (Rp). undefined = "Semua harga". */
  maxPrice?: number;
  facilityIds: string[];
  crowdLevels: CrowdLevel[];
  minRating?: MinRating;
  /** undefined = bawaan backend: relevansi bila ada kata kunci, selain itu nama */
  sort?: ExploreSort;
  groupBy?: ExploreGroup;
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
  /** Ulasan milik akun yang sedang masuk */
  isMine?: boolean;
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

/* ---------- Itinerary ---------- */

export type ItineraryStatus = "OK" | "OVER";

/** Satu pemberhentian dalam satu hari itinerary. */
export interface ItineraryStop {
  id: string;
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  category: PublicCategory;
  district: PublicDistrict;
  /**
   * Jam buka destinasi pada tanggal kunjungan, untuk informasi saja. "closed" = tutup;
   * null = belum diketahui (backend baru mengirimnya setelah jadwal disimpan).
   */
  openingHours: StopOpeningHours;
  /** Jam kunjungan itinerary (format "HH:MM"); "" = belum diisi. */
  startTime: string;
  endTime: string;
  /** Estimasi biaya per orang (Rupiah). */
  costPerPerson: number;
  crowdLevel: CrowdLevel | null;
  /** ISO 8601; acuan peringatan keramaian. */
  crowdUpdatedAt?: string;
  /** AUTO = dipilih itinerary cerdas (bisa diganti/acak ulang), MANUAL = ditambah sendiri. */
  source?: ItineraryStopSource;
  /** Alasan sistem memilih destinasi ini (hanya AUTO). */
  reason?: string;
}

export type StopOpeningHours = { open: string; close: string } | "closed" | null;

export type ItineraryStopSource = "AUTO" | "MANUAL";

/** Kecepatan perjalanan itinerary cerdas: jumlah destinasi per hari. */
export type ItineraryPace = "SANTAI" | "SEDANG" | "PADAT";

export interface ItineraryPreferences {
  pace: ItineraryPace;
  /** id kategori backend (angka). */
  categoryIds: number[];
  districtIds: number[];
}

/** Kategori untuk pilihan "yang kamu suka" di itinerary cerdas. */
export interface ItineraryCategoryOption {
  id: number;
  slug: string;
  name: string;
  destinationCount: number;
}

export interface ItineraryDay {
  /** "YYYY-MM-DD" */
  date: string;
  stops: ItineraryStop[];
}

export interface Itinerary {
  id: string;
  slug: string;
  title: string;
  /** "YYYY-MM-DD" */
  startDate: string;
  /** "YYYY-MM-DD" */
  endDate: string;
  participants: number;
  /** Batas budget total (Rupiah). */
  budget: number;
  days: ItineraryDay[];
  /** ISO 8601 */
  updatedAt: string;
  /** Preferensi itinerary cerdas (null = dibuat manual). */
  preferences?: ItineraryPreferences | null;
}

export interface ItineraryDayCost {
  date: string;
  dayNumber: number;
  stopCount: number;
  /** Total estimasi per orang untuk hari ini. */
  perPerson: number;
  /** perPerson × participants. */
  total: number;
}

export interface ItinerarySummary {
  dayCount: number;
  stopCount: number;
  /** Jumlah seluruh estimasi per orang. */
  perPersonTotal: number;
  /** perPersonTotal × participants. */
  total: number;
  /** Batas budget total (Rupiah). */
  budget: number;
  status: ItineraryStatus;
  /** Persentase budget terpakai (dibulatkan). */
  percentUsed: number;
  /** Positif = sisa budget; negatif = melebihi budget. */
  difference: number;
  /** true bila belum ada destinasi sama sekali. */
  isDraft: boolean;
  days: ItineraryDayCost[];
}

export interface ItineraryListItem extends Itinerary {
  summary: ItinerarySummary;
}

/** Pilihan destinasi untuk picker di Builder. */
export interface ItineraryDestinationOption {
  id: string;
  slug: string;
  name: string;
  category: PublicCategory;
  district: PublicDistrict;
  estimatedCostPerPerson: number;
  priceUnit: string;
  crowdLevel: CrowdLevel | null;
  crowdUpdatedAt?: string;
  imageUrl?: string;
  imageAlt: string;
}

export interface ItineraryCreateInput {
  title: string;
  startDate: string;
  endDate: string;
  participants: number;
  budget: number;
}

export interface ItinerarySaveInput extends ItineraryCreateInput {
  days: ItineraryDay[];
}

export interface ItineraryGenerateInput extends ItineraryCreateInput {
  pace: ItineraryPace;
  categoryIds: number[];
}

export interface ItineraryRegenerateInput {
  pace?: ItineraryPace;
  categoryIds?: number[];
}

export interface ItineraryListData {
  items: ItineraryListItem[];
  /** Waktu data dibuat (ISO); acuan teks relatif. */
  generatedAt: string;
}

export interface ItineraryBuilderData {
  itinerary: ItineraryListItem;
  destinations: ItineraryDestinationOption[];
  categories: ItineraryCategoryOption[];
  generatedAt: string;
}

export interface ItineraryMutationSuccess {
  ok: true;
  message: string;
  itinerary?: ItineraryListItem;
  /** Catatan itinerary cerdas, mis. budget tidak cukup untuk semua jadwal. */
  notes?: string[];
}

export interface ItineraryMutationFailure {
  ok: false;
  message: string;
  fieldErrors?: Record<string, string>;
}

export type ItineraryMutationResult = ItineraryMutationSuccess | ItineraryMutationFailure;

/* ---------- Rekomendasi ---------- */

export interface GeneralRecommendationsData {
  items: DestinationCardItem[];
  /** Jumlah seluruh destinasi publik untuk CTA "Jelajahi semua N hasil". */
  catalogSize: number;
  generatedAt: string;
}

export type GeneralRecommendationFilter = "all" | "alam" | "kuliner";

export interface PersonalizationProfile {
  /** Slug favorit milik user yang login. */
  favoriteSlugs: string[];
  /** Rating yang pernah diberikan user. */
  ratings: { destinationSlug: string; rating: ReviewRating }[];
}

/** Halaman Favorit. */
export interface FavoritesData {
  items: DestinationCardItem[];
  /** Nama favorit yang sedang tidak terbit, jadi tidak punya halaman publik. */
  unavailable: string[];
}

/** Data minimal destinasi favorit / yang dirating, untuk menyusun alasan rekomendasi. */
export type ProfileDestination = Pick<DestinationCardItem, "slug" | "category" | "district">;

export type RecommendationReasonKind = "favorite" | "rating" | "diversity" | "quality";

export interface RecommendationReason {
  kind: RecommendationReasonKind;
  title: string;
  description: string;
}

export interface PersonalRecommendation {
  /** 1–10, urutan personal (bukan skor kualitas). */
  rank: number;
  destination: DestinationCardItem;
  /** 0–100. */
  qualityScore: number;
  /** Slot kategori saat ini, mis. objek wisata ke-1 dari maksimal 3. */
  categorySlot: number;
  categoryQuota: number;
  reasons: RecommendationReason[];
}

export interface RecommendationCategorySummary {
  category: PublicCategory;
  count: number;
  /** Selalu 3 pada desain ini. */
  quota: number;
}

export interface PersonalRecommendationsData {
  profile: PersonalizationProfile;
  items: PersonalRecommendation[];
  categories: RecommendationCategorySummary[];
  generatedAt: string;
}
