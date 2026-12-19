/**
 * Sesi area kerja Admin & Pengelola (server saja: memakai `next/headers`).
 *
 * Mode mock: kredensial dicocokkan dengan akun demo, cookie berisi ID akun (tanpa
 * tanda tangan — cukup untuk pratinjau). Mode backend: memakai `login()` yang sudah
 * ada lalu memeriksa `user.role`; kontrak API tidak berubah. Saat backend auth
 * siap, cukup ganti isi file ini (mis. simpan token) — halaman & proxy tidak perlu diubah.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_WORKSPACE_ACCOUNTS } from "@/mocks/auth/demo-accounts";
import {
  WORKSPACE_AUTH,
  WORKSPACE_SESSION_MAX_AGE,
  workspaceLoginHref,
  type WorkspaceRole,
} from "@/lib/workspace-auth";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

export const isWorkspaceDemoMode = () => USE_MOCK;

/** Petunjuk akun demo untuk halaman masuk; null di mode backend. */
export function getWorkspaceDemoHint(role: WorkspaceRole) {
  if (!USE_MOCK) return null;
  const { email, password } = DEMO_WORKSPACE_ACCOUNTS[role];
  return { email, password };
}

export type WorkspaceSignInResult = { ok: true; accountId: string } | { ok: false; message: string };

const INVALID_CREDENTIALS = "Email atau kata sandi tidak sesuai.";

export async function signInWorkspace(
  role: WorkspaceRole,
  credentials: { email: string; password: string }
): Promise<WorkspaceSignInResult> {
  const email = credentials.email.trim().toLowerCase();

  if (USE_MOCK) {
    const account = DEMO_WORKSPACE_ACCOUNTS[role];
    if (email !== account.email || credentials.password !== account.password) {
      return { ok: false, message: INVALID_CREDENTIALS };
    }
    return { ok: true, accountId: account.id };
  }

  // api.ts melempar error saat diimpor bila env belum ada, jadi diimpor secara lazy.
  const { login } = await import("./login");
  try {
    const { user } = await login({ email, password: credentials.password });
    if (user.role !== WORKSPACE_AUTH[role].accountRole || !user.is_active) {
      return { ok: false, message: "Akun ini tidak memiliki akses ke area ini." };
    }
    return { ok: true, accountId: user.id };
  } catch {
    return { ok: false, message: INVALID_CREDENTIALS };
  }
}

/** Dipanggil dari Server Action saja (cookie hanya bisa ditulis di sana). */
export async function setWorkspaceSession(role: WorkspaceRole, accountId: string) {
  const { cookieName, basePath } = WORKSPACE_AUTH[role];
  (await cookies()).set(cookieName, accountId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: basePath,
    maxAge: WORKSPACE_SESSION_MAX_AGE,
  });
}

/** Dipanggil dari Server Action saja. */
export async function clearWorkspaceSession(role: WorkspaceRole) {
  const { cookieName, basePath } = WORKSPACE_AUTH[role];
  (await cookies()).delete({ name: cookieName, path: basePath });
}

/** ID akun dari sesi yang valid, atau null. */
export async function getWorkspaceSession(role: WorkspaceRole): Promise<string | null> {
  const value = (await cookies()).get(WORKSPACE_AUTH[role].cookieName)?.value;
  if (!value) return null;
  if (USE_MOCK && value !== DEMO_WORKSPACE_ACCOUNTS[role].id) return null;
  return value;
}

/**
 * Pemeriksaan kedua setelah proxy: wajib di setiap Server Action & di dalam
 * batas <Suspense> (bukan di level atas layout). Tanpa sesi → halaman masuk area.
 */
export async function requireWorkspaceSession(role: WorkspaceRole): Promise<string> {
  const accountId = await getWorkspaceSession(role);
  if (!accountId) redirect(workspaceLoginHref(role));
  return accountId;
}
