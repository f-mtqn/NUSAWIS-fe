/**
 * Sesi area kerja Admin & Pengelola (server saja: memakai `next/headers`).
 *
 * Mode backend: satu-satunya bukti login adalah cookie `access_token` milik backend.
 * Keabsahan sesi & peran selalu ditanyakan ke `GET /users/me`; isi cookie tidak pernah
 * dipercaya di sini. Mode mock (akun demo) hanya untuk pengembangan, lihat
 * WORKSPACE_MOCK_ENABLED.
 */
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_WORKSPACE_ACCOUNTS } from "@/mocks/auth/demo-accounts";
import {
  SESSION_COOKIE_NAME,
  WORKSPACE_AUTH,
  WORKSPACE_MOCK_ENABLED,
  WORKSPACE_MOCK_SESSION_MAX_AGE,
  workspaceLoginHref,
  type WorkspaceRole,
} from "@/lib/workspace-auth";
import { ApiError, fetcher } from "@/services/api";
import type { UserOut } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";
import { getMe } from "./profile";

/** Identitas pemilik sesi yang sudah divalidasi. */
export type WorkspaceUser = Pick<UserOut, "id" | "name" | "email" | "role">;

export type WorkspaceSignInResult = { ok: true } | { ok: false; message: string };

const INVALID_CREDENTIALS = "Email atau kata sandi tidak sesuai.";
const NO_ACCESS = "Akun ini tidak memiliki akses ke area ini.";
const SERVER_UNREACHABLE = "Server tidak dapat dihubungi. Coba lagi beberapa saat.";

/* ---------- Cookie sesi backend ---------- */

type SessionCookie = {
  value: string;
  maxAge?: number;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
};

/** Ambil cookie sesi dari header Set-Cookie respons login, beserta atribut yang ditetapkan backend. */
function readSessionCookie(headers: Headers): SessionCookie | null {
  const prefix = `${SESSION_COOKIE_NAME}=`;
  const raw = headers.getSetCookie().find((cookie) => cookie.startsWith(prefix));
  if (!raw) return null;

  const [pair, ...attributes] = raw.split(";").map((part) => part.trim());
  const value = pair.slice(prefix.length);
  if (!value) return null;

  const attribute = new Map(
    attributes.map((item) => {
      const [name, ...rest] = item.split("=");
      return [name.toLowerCase(), rest.join("=")] as const;
    })
  );
  const maxAge = Number(attribute.get("max-age"));
  const sameSite = attribute.get("samesite")?.toLowerCase();

  return {
    value,
    maxAge: Number.isFinite(maxAge) && maxAge > 0 ? maxAge : undefined,
    secure: attribute.has("secure"),
    sameSite: sameSite === "strict" || sameSite === "none" ? sameSite : "lax",
  };
}

/** Cabut sesi di backend. `token` diisi bila cookie-nya belum/tidak disimpan di browser. */
async function revokeBackendSession(token?: string) {
  try {
    await fetcher<unknown>(AUTH_ENDPOINTS.logout, {
      method: "POST",
      skipAuthRedirect: true,
      ...(token ? { headers: { Cookie: `${SESSION_COOKIE_NAME}=${token}` } } : {}),
    });
  } catch (error) {
    // 401 = sesi memang sudah berakhir. Selain itu token masih berlaku sampai kedaluwarsa.
    if (error instanceof ApiError && error.status === 401) return;
    console.error("Sesi gagal dicabut di backend:", error instanceof Error ? error.message : error);
  }
}

/* ---------- Masuk & keluar (Server Action saja: menulis cookie) ---------- */

export async function signInWorkspace(
  role: WorkspaceRole,
  credentials: { email: string; password: string }
): Promise<WorkspaceSignInResult> {
  const email = credentials.email.trim().toLowerCase();
  if (WORKSPACE_MOCK_ENABLED) return signInDemo(role, email, credentials.password);

  let session: SessionCookie | null = null;
  let user: UserOut;
  try {
    user = await fetcher<UserOut>(AUTH_ENDPOINTS.login, {
      method: "POST",
      body: JSON.stringify({ email, password: credentials.password }),
      skipAuthRedirect: true,
      onResponse: (response) => {
        session = readSessionCookie(response.headers);
      },
    });
  } catch (error) {
    return { ok: false, message: signInErrorMessage(error) };
  }

  // Penugasan di dalam callback tidak terlacak oleh analisis alur TypeScript.
  const issued = session as SessionCookie | null;
  if (!issued) return { ok: false, message: SERVER_UNREACHABLE };

  if (user.role !== WORKSPACE_AUTH[role].accountRole || !user.is_active) {
    // Backend sudah telanjur membuat sesi untuk akun ini; jangan dibiarkan menggantung.
    await revokeBackendSession(issued.value);
    return { ok: false, message: NO_ACCESS };
  }

  const { value, ...options } = issued;
  (await cookies()).set(SESSION_COOKIE_NAME, value, { ...options, httpOnly: true, path: "/" });
  return { ok: true };
}

function signInErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return SERVER_UNREACHABLE;
  if (error.status === 401 || error.status === 422) return INVALID_CREDENTIALS;
  // 403 akun nonaktif, 429 terlalu banyak percobaan, 503 layanan mati: pesan backend lebih jelas.
  return error.status === 403 || error.status === 429 || error.status === 503 ? error.message : SERVER_UNREACHABLE;
}

export async function signOutWorkspace(role: WorkspaceRole) {
  const store = await cookies();
  if (WORKSPACE_MOCK_ENABLED) {
    const { mockCookieName, basePath } = WORKSPACE_AUTH[role];
    store.delete({ name: mockCookieName, path: basePath });
    return;
  }
  if (store.get(SESSION_COOKIE_NAME)?.value) await revokeBackendSession();
  store.delete({ name: SESSION_COOKIE_NAME, path: "/" });
}

/* ---------- Validasi sesi ---------- */

/** Pemilik cookie sesi menurut backend. Di-cache per request agar shell & halaman cukup satu panggilan. */
const readBackendUser = cache(async (): Promise<UserOut | null> => {
  if (!(await cookies()).get(SESSION_COOKIE_NAME)?.value) return null;
  try {
    return await getMe(); // 401 → null
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null; // akun dinonaktifkan
    throw error;
  }
});

/**
 * Pemilik sesi bila sah DAN perannya sesuai area, selain itu null.
 * Melempar error bila backend tidak dapat memastikan (mis. mati): akses tidak pernah diberikan.
 */
export async function getWorkspaceSession(role: WorkspaceRole): Promise<WorkspaceUser | null> {
  if (WORKSPACE_MOCK_ENABLED) return readDemoUser(role);
  const user = await readBackendUser();
  if (!user || !user.is_active || user.role !== WORKSPACE_AUTH[role].accountRole) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/**
 * Pemeriksaan sebenarnya setelah proxy: wajib di setiap Server Action & halaman panel,
 * di dalam batas <Suspense> dan di LUAR try/catch (redirect bekerja dengan melempar).
 * Tanpa sesi yang sah → halaman masuk area.
 */
export async function requireWorkspaceSession(role: WorkspaceRole): Promise<WorkspaceUser> {
  const user = await getWorkspaceSession(role);
  if (!user) redirect(workspaceLoginHref(role));
  return user;
}

/* ---------- Mode mock (pengembangan) ---------- */

async function signInDemo(role: WorkspaceRole, email: string, password: string): Promise<WorkspaceSignInResult> {
  const account = DEMO_WORKSPACE_ACCOUNTS[role];
  if (email !== account.email || password !== account.password) return { ok: false, message: INVALID_CREDENTIALS };
  const { mockCookieName, basePath } = WORKSPACE_AUTH[role];
  (await cookies()).set(mockCookieName, account.id, {
    httpOnly: true,
    sameSite: "lax",
    path: basePath,
    maxAge: WORKSPACE_MOCK_SESSION_MAX_AGE,
  });
  return { ok: true };
}

async function readDemoUser(role: WorkspaceRole): Promise<WorkspaceUser | null> {
  const { mockCookieName, accountRole } = WORKSPACE_AUTH[role];
  const account = DEMO_WORKSPACE_ACCOUNTS[role];
  if ((await cookies()).get(mockCookieName)?.value !== account.id) return null;
  return { id: account.id, name: account.name, email: account.email, role: accountRole };
}
