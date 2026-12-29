export const PUBLIC_SIMULATIONS = ["loading", "slow", "empty", "error"] as const;
export type PublicSimulation = (typeof PUBLIC_SIMULATIONS)[number];
export type PublicMockSimulation = "slow" | "empty" | "error";

export function parsePublicSimulation(value?: string | string[]): PublicSimulation | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return PUBLIC_SIMULATIONS.find((simulation) => simulation === raw);
}

export function toPublicMockSimulation(simulation?: PublicSimulation): PublicMockSimulation | undefined {
  if (!simulation) return undefined;
  return simulation === "loading" ? "slow" : simulation;
}
