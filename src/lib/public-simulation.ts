/** Mode simulasi data contoh untuk halaman publik (beranda, jelajahi, itinerary). */
export const PUBLIC_SIMULATIONS = ["loading", "slow", "empty", "error"] as const;
export type PublicSimulation = (typeof PUBLIC_SIMULATIONS)[number];
export type PublicMockSimulation = "slow" | "empty" | "error";

/** Validasi ?simulate=... ; nilai lain diabaikan. */
export function parsePublicSimulation(value?: string | string[]): PublicSimulation | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return PUBLIC_SIMULATIONS.find((simulation) => simulation === raw);
}

/** "loading" adalah alias "slow" agar sesuai bahasa desain. */
export function toPublicMockSimulation(simulation?: PublicSimulation): PublicMockSimulation | undefined {
  if (!simulation) return undefined;
  return simulation === "loading" ? "slow" : simulation;
}
