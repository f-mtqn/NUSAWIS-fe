import type { AccountCreateInput, AccountMutationResult } from "@/types/admin";
import type { UserRole } from "@/types/auth";

export interface AccountActions {
  create: (request: { input: AccountCreateInput }) => Promise<AccountMutationResult>;
  changeRole: (request: { id: string; role: UserRole }) => Promise<AccountMutationResult>;
  changeStatus: (request: { id: string; isActive: boolean }) => Promise<AccountMutationResult>;
  saveAssignments: (request: { id: string; destinationIds: string[] }) => Promise<AccountMutationResult>;
}

export interface AccountRoutes {
  destinations: string;
  businessVerification: string;
}

export type AccountFeedback = {
  tone: "success" | "error";
  text: string;
  action?: { label: string; onClick: () => void };
};
