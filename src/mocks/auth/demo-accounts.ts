import type { WorkspaceRole } from "@/lib/workspace-auth";

/**
 * Akun demo untuk halaman masuk privat (mode mock saja).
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
    id: "adm-001",
    name: "Sinta",
    email: "sinta@abc.go.id",
    password: "admin123",
  },
  pengelola: {
    id: "adm-002",
    name: "Budi",
    email: "budi@contoh.id",
    password: "pengelola123",
  },
};
