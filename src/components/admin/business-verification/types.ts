import type { BusinessDecisionInput, BusinessDecisionResult } from "@/types/admin";

export type DecideSubmission = (request: { id: string; input: BusinessDecisionInput }) => Promise<BusinessDecisionResult>;

export interface BusinessVerificationRoutes {
  accounts?: string;
  destinations?: string;
  history?: string;
}

export type VerificationFeedback = {
  tone: "success" | "error";
  text: string;
  action?: { label: string; href: string };
};
