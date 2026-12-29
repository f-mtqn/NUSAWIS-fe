import type { AccountCreateInput, AccountMutationResult } from "@/types/admin";
import type { UserRole } from "@/types/auth";

/** Server Action yang disuntikkan halaman; komponen tidak tahu implementasinya. */
export interface AccountActions {
  create: (request: { input: AccountCreateInput }) => Promise<AccountMutationResult>;
  changeRole: (request: { id: string; role: UserRole }) => Promise<AccountMutationResult>;
  changeStatus: (request: { id: string; isActive: boolean }) => Promise<AccountMutationResult>;
  saveAssignments: (request: { id: string; destinationIds: string[] }) => Promise<AccountMutationResult>;
}

export interface AccountRoutes {
  /** Kelola Destinasi; destinasi dibuka lewat ?tinjau=<id> */
  destinations: string;
  /** Verifikasi Usaha; usaha pemilik dibuka lewat ?pemilik=<id> */
  businessVerification: string;
}

export type AccountFeedback = {
  tone: "success" | "error";
  text: string;
  action?: { label: string; onClick: () => void };
};
