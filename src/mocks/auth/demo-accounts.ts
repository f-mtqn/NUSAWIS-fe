import type { WorkspaceRole } from "@/lib/workspace-auth";
import { MOCK_ADMIN_PROFILE } from "@/mocks/admin/summary";
import { MOCK_PENGELOLA_ACCOUNT_ID } from "@/mocks/pengelola/destinations";

/**
 * Akun demo untuk halaman masuk privat (mode mock saja). ID-nya sama dengan akun
 * di mocks/admin/accounts.ts, sehingga profil & data turunan tetap konsisten.
 * Kata sandi ini fiktif dan hanya untuk pratinjau.
 */
export interface DemoWorkspaceAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

export const DEMO_WORKSPACE_ACCOUNTS: Record<WorkspaceRole, DemoWorkspaceAccount> = {
  admin: {
    id: MOCK_ADMIN_PROFILE.id,
    name: MOCK_ADMIN_PROFILE.name,
    email: "sinta@abc.go.id",
    password: "admin123",
  },
  pengelola: {
    id: MOCK_PENGELOLA_ACCOUNT_ID,
    name: "Budi",
    email: "budi@contoh.id",
    password: "pengelola123",
  },
};
