/**
 * Data contoh (fiktif) modul Rekomendasi. Pilihan umum memakai 12 destinasi
 * kurasi; rekomendasi personal memakai 10 destinasi dengan peringkat dan skor
 * kualitas dari desain. Semua destinasi diresolusi dari dataset publik yang
 * sama dengan Beranda/Jelajahi.
 *
 * HANYA diimpor oleh service layer (src/services/public).
 */
import {
  buildPersonalRecommendationReasons,
  PERSONAL_CATEGORY_QUOTA,
  summarizeRecommendationCategories,
} from "@/lib/public-recommendations";
import type {
  DestinationCardItem,
  PersonalizationProfile,
  PersonalRecommendation,
  PublicDestination,
  PublicViewer,
  RecommendationCategorySummary,
  ReviewRating,
} from "@/types/public";
import { getMockPublicDestinations } from "./destinations";

const PROFILE_VIEWER: PublicViewer = { id: "user-rani", name: "Rani" };

/** 12 pilihan umum, berurutan seperti desain. */
export const MOCK_GENERAL_RECOMMENDATION_SLUGS = [
  "taman-lembah-aruna",
  "danau-seroja",
  "warung-rasa-desa",
  "pondok-teduh",
  "bukit-cakrawala",
  "kedai-pagi-aruna",
  "angkutan-jelajah-abc",
  "pemandu-sahabat-alam",
  "lokakarya-anyaman",
  "kebun-wana-asri",
  "dapur-seroja",
  "wisma-aruna",
];

/** Peringkat personal dan skor kualitas dari desain. */
const PERSONAL_SEED: { slug: string; qualityScore: number }[] = [
  { slug: "taman-lembah-aruna", qualityScore: 92 },
  { slug: "danau-seroja", qualityScore: 89 },
  { slug: "warung-rasa-desa", qualityScore: 86 },
  { slug: "pondok-teduh", qualityScore: 94 },
  { slug: "bukit-cakrawala", qualityScore: 88 },
  { slug: "kedai-pagi-aruna", qualityScore: 83 },
  { slug: "angkutan-jelajah-abc", qualityScore: 81 },
  { slug: "pemandu-sahabat-alam", qualityScore: 96 },
  { slug: "lokakarya-anyaman", qualityScore: 90 },
  { slug: "wisma-aruna", qualityScore: 84 },
];

export const MOCK_PERSONALIZATION_PROFILE: PersonalizationProfile = {
  viewer: PROFILE_VIEWER,
  favoriteSlugs: [
    "taman-lembah-aruna",
    "danau-seroja",
    "warung-rasa-desa",
    "pondok-teduh",
    "angkutan-jelajah-abc",
    "pemandu-sahabat-alam",
  ],
  ratings: [
    { destinationSlug: "taman-lembah-aruna", rating: 5 },
    { destinationSlug: "warung-rasa-desa", rating: 4 },
    { destinationSlug: "lokakarya-anyaman", rating: 5 },
  ] satisfies { destinationSlug: string; rating: ReviewRating }[],
};

function findDestination(slug: string): PublicDestination {
  const destination = getMockPublicDestinations().find((item) => item.slug === slug);
  if (!destination) throw new Error(`Mock rekomendasi: destinasi ${slug} tidak ditemukan.`);
  return destination;
}

function toCard(destination: PublicDestination): DestinationCardItem {
  return {
    id: destination.id,
    slug: destination.slug,
    name: destination.name,
    category: destination.category,
    district: destination.district,
    rating: destination.rating,
    reviewCount: destination.reviewCount,
    price: destination.price,
    crowdLevel: destination.crowdLevel,
    imageUrl: destination.imageUrl,
    imageAlt: destination.imageAlt,
  };
}

export function getMockGeneralRecommendations(): DestinationCardItem[] {
  return MOCK_GENERAL_RECOMMENDATION_SLUGS.map((slug) => toCard(findDestination(slug)));
}

export function getMockPersonalRecommendations(): {
  profile: PersonalizationProfile;
  items: PersonalRecommendation[];
  categories: RecommendationCategorySummary[];
} {
  const profile = MOCK_PERSONALIZATION_PROFILE;
  const favoriteDestinations = profile.favoriteSlugs.map((slug) => toCard(findDestination(slug)));
  const ratedDestinations = profile.ratings.map((item) => ({
    destination: toCard(findDestination(item.destinationSlug)),
    rating: item.rating,
  }));

  const slots = new Map<string, number>();
  const items = PERSONAL_SEED.map((entry, index) => {
    const destination = toCard(findDestination(entry.slug));
    const categorySlot = (slots.get(destination.category.id) ?? 0) + 1;
    slots.set(destination.category.id, categorySlot);

    return {
      rank: index + 1,
      destination,
      qualityScore: entry.qualityScore,
      categorySlot,
      categoryQuota: PERSONAL_CATEGORY_QUOTA,
      reasons: buildPersonalRecommendationReasons({
        destination,
        profile,
        favoriteDestinations,
        ratedDestinations,
        qualityScore: entry.qualityScore,
        categorySlot,
        categoryQuota: PERSONAL_CATEGORY_QUOTA,
      }),
    };
  });

  return {
    profile,
    items,
    categories: summarizeRecommendationCategories(
      items.map((item) => item.destination),
      PERSONAL_CATEGORY_QUOTA
    ),
  };
}
