/**
 * Helper murni halaman Detail Wisata (dipakai server & klien):
 * parsing mode simulasi, format jam kunjungan, tautan peta, dan ringkasan ulasan.
 */
import type { DestinationLocation, DestinationVisitInfo, PublicReview, PublicViewer, ReviewSummary } from "@/types/public";
import {
  PUBLIC_SIMULATIONS,
  parsePublicSimulation,
  toPublicMockSimulation,
  type PublicMockSimulation,
  type PublicSimulation,
} from "./public-simulation";

/** Pengunjung contoh untuk mode pratinjau `?masuk=1` (mock sesi). */
export const MOCK_PUBLIC_VIEWER: PublicViewer = { id: "user-rani", name: "Rani" };

/** Parameter URL untuk membuka halaman dalam mode pengunjung masuk. */
export const DEMO_SESSION_PARAM = "masuk";

/** Alias lama untuk halaman detail. */
export const DESTINATION_SIMULATIONS = PUBLIC_SIMULATIONS;
export type DestinationSimulation = PublicSimulation;
export type DestinationMockSimulation = PublicMockSimulation;
export const parseDestinationSimulation = parsePublicSimulation;
export const toDestinationMockSimulation = toPublicMockSimulation;

/** "setiap hari, 08.00–17.00" (atau "setiap hari, 24 jam"). */
export function formatVisitHours(visit: Pick<DestinationVisitInfo, "days" | "open" | "close">) {
  const days = visit.days.charAt(0).toLowerCase() + visit.days.slice(1);
  if (visit.open === "24 jam") return `${days}, buka 24 jam`;
  return visit.close ? `${days}, ${visit.open}–${visit.close}` : `${days}, ${visit.open}`;
}

/** Tautan petunjuk arah Google Maps (tanpa API key). */
export function directionsUrl(location: Pick<DestinationLocation, "lat" | "lng">) {
  return `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
}

/** Rata-rata satu desimal dari daftar rating; 0 bila kosong. */
export function summarizeReviewList(reviews: Pick<PublicReview, "rating">[]): ReviewSummary {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}
