import type { CrowdLevel, Paginated } from "./admin";

export type { CrowdLevel, Paginated };

export type PublicCategoryId = string;

export interface PublicCategory {
  id: PublicCategoryId;
  name: string;
}

export interface PublicDistrict {
  id: string;
  name: string;
}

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
  rating: number;
  reviewCount: number;
  price: PriceRange;
  crowdLevel: CrowdLevel | null;
  imageUrl?: string;
  imageAlt: string;
}

export interface CrowdStatusItem {
  destinationId: string;
  slug: string;
  name: string;
  visitorCount: number;
  crowdLevel: CrowdLevel;
  updatedAt: string;
}

export interface HeroContent {
  badge: string;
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
  generatedAt: string;
}

/* ---------- Jelajahi (pencarian & filter) ---------- */

export interface PublicFacility {
  id: string;
  name: string;
}

export interface PublicDestination extends DestinationCardItem {
  facilityIds: string[];
  keywords: string[];
}

export type MinRating = 4 | 4.5;

export type ExploreSort = "relevance" | "name" | "price_asc" | "price_desc" | "rating" | "updated";
export type ExploreGroup = "category" | "district";

export interface ExploreFilters {
  search?: string;
  categoryId?: PublicCategoryId;
  districtId?: string;
  maxPrice?: number;
  facilityIds: string[];
  crowdLevels: CrowdLevel[];
  minRating?: MinRating;
  sort?: ExploreSort;
  groupBy?: ExploreGroup;
}

export interface ExploreQuery extends ExploreFilters {
  page: number;
  pageSize: number;
}

export interface ExploreResult extends Paginated<DestinationCardItem> {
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

export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export interface PublicReview {
  id: string;
  destinationId: string;
  authorName: string;
  rating: ReviewRating;
  comment: string;
  createdAt: string;
  isMine?: boolean;
}

export interface ReviewSummary {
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

export interface PublicViewer {
  id: string;
  name: string;
}

export interface DestinationPhoto {
  url: string;
  alt: string;
}

export interface DestinationContact {
  phone: string;
  email: string;
}

export interface DestinationVisitInfo {
  days: string;
  open: string;
  close: string;
  price: PriceRange;
  priceUnit: string;
  priceBreakdown: { label: string; price: number }[];
  contact: DestinationContact;
}

export interface DestinationCharacteristic {
  label: string;
  value: string;
}

export interface DestinationCharacteristics {
  title: string;
  items: DestinationCharacteristic[];
  note?: string;
}

export interface DestinationCrowdSnapshot {
  visitorCount: number;
  capacity: number;
  level: CrowdLevel;
  updatedAt: string;
}

export interface DestinationLocation {
  address: string;
  shortAddress: string;
  lat: number;
  lng: number;
}

export interface PublicDestinationDetail extends PublicDestination {
  description: string;
  photos: DestinationPhoto[];
  visit: DestinationVisitInfo;
  facilities: PublicFacility[];
  characteristics: DestinationCharacteristics;
  crowd?: DestinationCrowdSnapshot;
  location: DestinationLocation;
  reviewSummary: ReviewSummary;
}

/* ---------- Itinerary ---------- */

export type ItineraryStatus = "OK" | "OVER";

export interface ItineraryStop {
  id: string;
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  category: PublicCategory;
  district: PublicDistrict;
  openingHours: StopOpeningHours;
  startTime: string;
  endTime: string;
  costPerPerson: number;
  crowdLevel: CrowdLevel | null;
  crowdUpdatedAt?: string;
  source?: ItineraryStopSource;
  reason?: string;
}

export type StopOpeningHours = { open: string; close: string } | "closed" | null;

export type ItineraryStopSource = "AUTO" | "MANUAL";

export type ItineraryPace = "SANTAI" | "SEDANG" | "PADAT";

export interface ItineraryPreferences {
  pace: ItineraryPace;
  categoryIds: number[];
  districtIds: number[];
}

export interface ItineraryCategoryOption {
  id: number;
  slug: string;
  name: string;
  destinationCount: number;
}

export interface ItineraryDay {
  date: string;
  stops: ItineraryStop[];
}

export interface Itinerary {
  id: string;
  slug: string;
  title: string;
  startDate: string;
  endDate: string;
  participants: number;
  budget: number;
  days: ItineraryDay[];
  updatedAt: string;
  preferences?: ItineraryPreferences | null;
}

export interface ItineraryDayCost {
  date: string;
  dayNumber: number;
  stopCount: number;
  perPerson: number;
  total: number;
}

export interface ItinerarySummary {
  dayCount: number;
  stopCount: number;
  perPersonTotal: number;
  total: number;
  budget: number;
  status: ItineraryStatus;
  percentUsed: number;
  difference: number;
  isDraft: boolean;
  days: ItineraryDayCost[];
}

export interface ItineraryListItem extends Itinerary {
  summary: ItinerarySummary;
}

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
  catalogSize: number;
  generatedAt: string;
}

export type GeneralRecommendationFilter = "all" | "alam" | "kuliner";

export interface PersonalizationProfile {
  favoriteSlugs: string[];
  ratings: { destinationSlug: string; rating: ReviewRating }[];
}

export interface FavoritesData {
  items: DestinationCardItem[];
  unavailable: string[];
}

export type ProfileDestination = Pick<DestinationCardItem, "slug" | "category" | "district">;

export type RecommendationReasonKind = "favorite" | "rating" | "diversity" | "quality";

export interface RecommendationReason {
  kind: RecommendationReasonKind;
  title: string;
  description: string;
}

export interface PersonalRecommendation {
  rank: number;
  destination: DestinationCardItem;
  qualityScore: number;
  categorySlot: number;
  categoryQuota: number;
  reasons: RecommendationReason[];
}

export interface RecommendationCategorySummary {
  category: PublicCategory;
  count: number;
  quota: number;
}

export interface PersonalRecommendationsData {
  profile: PersonalizationProfile;
  items: PersonalRecommendation[];
  categories: RecommendationCategorySummary[];
  generatedAt: string;
}
