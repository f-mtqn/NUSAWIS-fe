/**
 * Logika murni modul Rekomendasi: filter pilihan umum, ringkasan kategori,
 * dan penjelasan personalisasi. Tanpa React / sumber data.
 */
import type {
  DestinationCardItem,
  GeneralRecommendationFilter,
  PersonalizationProfile,
  ProfileDestination,
  PublicCategory,
  PublicCategoryId,
  RecommendationCategorySummary,
  RecommendationReason,
  ReviewRating,
} from "@/types/public";
import { formatRating } from "./public-routes";

export const PERSONAL_CATEGORY_QUOTA = 3;

export interface GeneralRecommendationFilterMeta {
  id: GeneralRecommendationFilter;
  label: string;
  categoryIds: PublicCategoryId[] | null;
  description: string;
}

export const GENERAL_RECOMMENDATION_FILTERS: GeneralRecommendationFilterMeta[] = [
  {
    id: "all",
    label: "Semua pilihan",
    categoryIds: null,
    description: "Mencakup enam kategori wisata dan layanan.",
  },
  {
    id: "alam",
    label: "Alam dan rekreasi",
    categoryIds: ["objek-wisata", "wisata-alam", "wisata-budaya", "wisata-buatan", "kegiatan-wisata", "kegiatan-layanan"],
    description: "Objek wisata dan kegiatan di Kabupaten ABC.",
  },
  {
    id: "kuliner",
    label: "Kuliner dan layanan",
    categoryIds: ["kuliner", "oleh-oleh", "akomodasi", "penginapan", "transportasi", "jasa-pemandu"],
    description: "Kuliner, penginapan, transportasi, dan jasa pemandu.",
  },
];

export const getGeneralFilterMeta = (filter: GeneralRecommendationFilter) =>
  GENERAL_RECOMMENDATION_FILTERS.find((item) => item.id === filter) ?? GENERAL_RECOMMENDATION_FILTERS[0];

export function matchesGeneralFilter(destination: DestinationCardItem, filter: GeneralRecommendationFilter) {
  const meta = getGeneralFilterMeta(filter);
  return !meta.categoryIds || meta.categoryIds.includes(destination.category.id);
}

export function filterGeneralRecommendations(
  items: DestinationCardItem[],
  filter: GeneralRecommendationFilter
) {
  return filter === "all" ? items : items.filter((destination) => matchesGeneralFilter(destination, filter));
}

const CATEGORY_ORDER: PublicCategoryId[] = [
  "objek-wisata",
  "kuliner",
  "akomodasi",
  "transportasi",
  "jasa-pemandu",
  "kegiatan-wisata",
  "kegiatan-layanan",
];

/** 3 Objek Wisata · 2 Kuliner · 2 Akomodasi · ... */
export function formatCategoryBreakdown(categories: RecommendationCategorySummary[]) {
  return categories.map((item) => `${item.count} ${item.category.name}`).join(" · ");
}

export function summarizeRecommendationCategories(
  destinations: DestinationCardItem[],
  quota = PERSONAL_CATEGORY_QUOTA
): RecommendationCategorySummary[] {
  const counts = new Map<PublicCategoryId, { category: PublicCategory; count: number }>();
  for (const destination of destinations) {
    const current = counts.get(destination.category.id);
    if (current) current.count++;
    else counts.set(destination.category.id, { category: destination.category, count: 1 });
  }

  // Kategori baru buatan Admin yang belum ada di CATEGORY_ORDER tetap ditampilkan, paling akhir.
  const order = [...CATEGORY_ORDER, ...[...counts.keys()].filter((id) => !CATEGORY_ORDER.includes(id))];
  return order.flatMap((id) => {
    const entry = counts.get(id);
    return entry ? [{ category: entry.category, count: entry.count, quota }] : [];
  });
}

/* ---------- Penjelasan personal ---------- */

export function buildPersonalRecommendationReasons({
  destination,
  profile,
  favoriteDestinations,
  ratedDestinations,
  qualityScore,
  categorySlot,
  categoryQuota = PERSONAL_CATEGORY_QUOTA,
}: {
  destination: DestinationCardItem;
  profile: PersonalizationProfile;
  favoriteDestinations: ProfileDestination[];
  ratedDestinations: { destination: ProfileDestination; rating: ReviewRating }[];
  qualityScore: number;
  categorySlot: number;
  categoryQuota?: number;
}): RecommendationReason[] {
  const isFavorite = profile.favoriteSlugs.includes(destination.slug);
  const categoryFavorites = favoriteDestinations.filter(
    (item) => item.category.id === destination.category.id
  );
  const districtFavorites = categoryFavorites.filter(
    (item) => item.district.id === destination.district.id
  );

  let favoriteDescription: string;
  if (isFavorite) {
    const others = Math.max(0, categoryFavorites.length - 1);
    favoriteDescription =
      `Anda menyimpan ${destination.name} sebagai favorit` +
      (others > 0 ? `, bersama ${others} favorit lain di kategori ${destination.category.name}.` : ".");
  } else if (categoryFavorites.length > 0) {
    favoriteDescription =
      `${categoryFavorites.length} favorit Anda berada di kategori ${destination.category.name}` +
      (districtFavorites.length > 0
        ? ` (${districtFavorites.length} di Kec. ${destination.district.name}).`
        : ".");
  } else {
    favoriteDescription =
      "Belum ada favorit langsung di kategori ini; pilihan ini melengkapi keragaman rekomendasi Anda.";
  }

  const ownRating = profile.ratings.find((item) => item.destinationSlug === destination.slug);
  const categoryRatings = ratedDestinations.filter(
    (item) => item.destination.category.id === destination.category.id
  );

  let ratingDescription: string;
  if (ownRating) {
    ratingDescription = `Anda memberi ${ownRating.rating} bintang pada destinasi ini.`;
  } else if (categoryRatings.length > 0) {
    ratingDescription = `Anda memberi rating pada ${categoryRatings.length} destinasi kategori ${destination.category.name}.`;
  } else if (destination.reviewCount === 0) {
    ratingDescription = "Belum ada ulasan pengunjung. Pilihan ini memberi kesempatan pada destinasi baru.";
  } else {
    ratingDescription =
      `Rating pengunjung ${formatRating(destination.rating)} dari ${destination.reviewCount} ulasan ` +
      "mendukung pilihan ini.";
  }

  return [
    {
      kind: "favorite",
      title: "Favorit Anda",
      description: favoriteDescription,
    },
    {
      kind: "rating",
      title: "Rating Anda",
      description: ratingDescription,
    },
    {
      kind: "diversity",
      title: "Keragaman kategori",
      description:
        categorySlot <= categoryQuota
          ? `Dipilih sebagai slot ${categorySlot} dari maksimal ${categoryQuota} untuk ${destination.category.name}.`
          : `Pilihan ke-${categorySlot} untuk ${destination.category.name}; batas ${categoryQuota} dilonggarkan karena kategori lain terbatas.`,
    },
    {
      kind: "quality",
      title: "Skor kualitas",
      description: `Skor kualitas ${qualityScore}/100 dihitung dari rata-rata rating dan jumlah ulasan (50 = belum ada ulasan). Peringkat personal tidak sama dengan skor ini.`,
    },
  ];
}
