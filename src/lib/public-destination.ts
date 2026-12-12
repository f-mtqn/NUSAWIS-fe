/**
 * Helper murni halaman Detail Wisata (dipakai server & klien):
 * parsing mode simulasi, format jam kunjungan, tautan peta, dan ringkasan ulasan.
 */
import type { DestinationLocation, DestinationVisitInfo, PublicReview, PublicViewer, ReviewSummary } from "@/types/public";

/** Pengunjung contoh untuk mode pratinjau `?masuk=1` (mock sesi). */
export const MOCK_PUBLIC_VIEWER: PublicViewer = { id: "user-rani", name: "Rani" };

/** Parameter URL untuk membuka halaman dalam mode pengunjung masuk. */
export const DEMO_SESSION_PARAM = "masuk";

/** Mode simulasi data yang didukung halaman detail. */
export const DESTINATION_SIMULATIONS = ["loading", "slow", "empty", "error"] as const;
export type DestinationSimulation = (typeof DESTINATION_SIMULATIONS)[number];
export type DestinationMockSimulation = "slow" | "empty" | "error";

/** Validasi ?simulate=... ; nilai lain diabaikan. */
export function parseDestinationSimulation(value?: string | string[]): DestinationSimulation | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return DESTINATION_SIMULATIONS.find((simulation) => simulation === raw);
}

/** "loading" adalah alias "slow" agar sesuai bahasa desain. */
export function toDestinationMockSimulation(
  simulation?: DestinationSimulation
): DestinationMockSimulation | undefined {
  if (!simulation) return undefined;
  return simulation === "loading" ? "slow" : simulation;
}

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
