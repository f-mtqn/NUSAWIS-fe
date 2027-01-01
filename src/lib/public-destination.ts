import type { DestinationLocation, DestinationVisitInfo, PublicReview, ReviewSummary } from "@/types/public";
import {
  PUBLIC_SIMULATIONS,
  parsePublicSimulation,
  toPublicMockSimulation,
  type PublicMockSimulation,
  type PublicSimulation,
} from "./public-simulation";

export const DESTINATION_SIMULATIONS = PUBLIC_SIMULATIONS;
export type DestinationSimulation = PublicSimulation;
export type DestinationMockSimulation = PublicMockSimulation;
export const parseDestinationSimulation = parsePublicSimulation;
export const toDestinationMockSimulation = toPublicMockSimulation;

export function formatVisitHours(visit: Pick<DestinationVisitInfo, "days" | "open" | "close">) {
  const days = visit.days.charAt(0).toLowerCase() + visit.days.slice(1);
  if (visit.open === "24 jam") return `${days}, buka 24 jam`;
  return visit.close ? `${days}, ${visit.open}–${visit.close}` : `${days}, ${visit.open}`;
}

const BUSINESS_CATEGORIES = new Set(["kuliner", "oleh-oleh", "akomodasi", "penginapan", "transportasi", "jasa-pemandu"]);

export const isBusinessCategory = (slug: string) => BUSINESS_CATEGORIES.has(slug);

export function directionsUrl(location: Pick<DestinationLocation, "lat" | "lng">) {
  return `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
}

export function summarizeReviewList(reviews: Pick<PublicReview, "rating">[]): ReviewSummary {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}
