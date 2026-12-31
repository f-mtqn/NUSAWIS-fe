import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE_NAME,
  WORKSPACE_AUTH,
  workspaceCookieName,
  workspaceLoginHref,
  type WorkspaceRole,
} from "@/lib/workspace-auth";
import { ApiError, fetcher } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import type { ChangePasswordPayload, UserOut } from "@/types/auth";
import { AUTH_ENDPOINTS } from "./endpoints";
import { changePassword, getMe } from "./profile";

export type WorkspaceUser = Pick<UserOut, "id" | "name" | "email" | "role">;

export type WorkspaceSignInResult = { ok: true } | { ok: false; message: string };

const INVALID_CREDENTIALS = "Email atau kata sandi tidak sesuai.";
const NO_ACCESS = "Akun ini tidak memiliki akses ke area ini.";
const SERVER_UNREACHABLE = "Server tidak dapat dihubungi. Coba lagi beberapa saat.";

const SESSION_ENDED = "Sesi kamu sudah habis. Silakan masuk lagi.";

const SESSION_MARKER_MAX_AGE = 7 * 24 * 60 * 60;

const sessionMarkerName = (role: WorkspaceRole) => `nusawis_masuk_${role}`;

/* ---------- Cookie sesi backend ---------- */

type SessionCookie = {
  value: string;
  maxAge?: number;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
};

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

async function revokeBackendSession(token?: string) {
  try {
    await fetcher<unknown>(AUTH_ENDPOINTS.logout, {
      method: "POST",
      skipAuthRedirect: true,
      ...(token ? { headers: { Cookie: `${SESSION_COOKIE_NAME}=${token}` } } : {}),
    });
  } catch (error) {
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

  const issued = session as SessionCookie | null;
  if (!issued) return { ok: false, message: SERVER_UNREACHABLE };

  if (user.role !== WORKSPACE_AUTH[role].accountRole || !user.is_active) {
    await revokeBackendSession(issued.value);
    return { ok: false, message: NO_ACCESS };
  }

  const { value, ...options } = issued;
  const store = await cookies();
  store.set(workspaceCookieName(role), value, { ...options, httpOnly: true, path: "/" });
  store.set(sessionMarkerName(role), "1", {
    ...options,
    maxAge: SESSION_MARKER_MAX_AGE,
    httpOnly: true,
    path: "/",
  });
  return { ok: true };
}

function signInErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return SERVER_UNREACHABLE;
  if (error.status === 401 || error.status === 422) return INVALID_CREDENTIALS;
  return error.status === 403 || error.status === 429 || error.status === 503 ? error.message : SERVER_UNREACHABLE;
}

async function clearWorkspaceCookies(role: WorkspaceRole) {
  const store = await cookies();
  store.delete({ name: workspaceCookieName(role), path: "/" });
  store.delete({ name: sessionMarkerName(role), path: "/" });
}

export async function signOutWorkspace(role: WorkspaceRole) {
  if ((await cookies()).get(SESSION_COOKIE_NAME)?.value) await revokeBackendSession();
  await clearWorkspaceCookies(role);
}

export async function changeWorkspacePassword(
  role: WorkspaceRole,
  payload: ChangePasswordPayload
): Promise<{ error: string | null }> {
  try {
    await changePassword(payload);
  } catch (error) {
    return { error: apiErrorMessage(error, "Kata sandi gagal diganti. Periksa koneksi lalu coba lagi.") };
  }
  await clearWorkspaceCookies(role);
  return { error: null };
}

/* ---------- Validasi sesi ---------- */

const readBackendUser = cache(async (): Promise<UserOut | null> => {
  if (!(await cookies()).get(SESSION_COOKIE_NAME)?.value) return null;
  try {
    return await getMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
});

export async function getWorkspaceSession(role: WorkspaceRole): Promise<WorkspaceUser | null> {
  const user = await readBackendUser();
  if (!user || !user.is_active || user.role !== WORKSPACE_AUTH[role].accountRole) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function getSessionEndedMessage(role: WorkspaceRole): Promise<string | null> {
  if (!(await cookies()).get(sessionMarkerName(role))?.value) return null;
  await readBackendUser();
  return SESSION_ENDED;
}

export async function requireWorkspaceSession(role: WorkspaceRole): Promise<WorkspaceUser> {
  const user = await getWorkspaceSession(role);
  if (!user) redirect(workspaceLoginHref(role));
  return user;
}
