/**
 * Konstanta & helper murni untuk sesi area kerja non-Wisatawan (Admin & Pengelola).
 * Tanpa impor server agar aman dipakai `src/proxy.ts`, server action, dan klien.
 * Halaman masuk di sini sengaja privat: jangan ditautkan dari Navbar, Footer, atau /login.
 */

export type WorkspaceRole = "admin" | "pengelola";

export interface WorkspaceAuthConfig {
  /** Akar area. */
  basePath: `/${string}`;
  loginPath: `/${string}`;
  homePath: `/${string}`;
  /** Peran akun (kontrak backend `UserRole`) yang boleh masuk area ini. */
  accountRole: "ADMIN" | "PENGELOLA";
}

export const WORKSPACE_AUTH: Record<WorkspaceRole, WorkspaceAuthConfig> = {
  admin: {
    basePath: "/admin",
    loginPath: "/admin/masuk",
    homePath: "/admin",
    accountRole: "ADMIN",
  },
  pengelola: {
    basePath: "/pengelola",
    loginPath: "/pengelola/masuk",
    homePath: "/pengelola",
    accountRole: "PENGELOLA",
  },
};

/**
 * Cookie sesi milik backend (httpOnly, path "/"), sama dengan yang dipakai situs publik.
 * Artinya satu browser = satu akun: masuk ke panel menggantikan sesi Wisatawan.
 */
export const SESSION_COOKIE_NAME = "access_token";

/** Area kerja pemilik path, atau null bila path bukan bagian area Admin/Pengelola. */
export function workspaceRoleForPath(pathname: string): WorkspaceRole | null {
  for (const role of Object.keys(WORKSPACE_AUTH) as WorkspaceRole[]) {
    const { basePath } = WORKSPACE_AUTH[role];
    if (pathname === basePath || pathname.startsWith(`${basePath}/`)) return role;
  }
  return null;
}

export const isWorkspaceLoginPath = (role: WorkspaceRole, pathname: string) =>
  pathname === WORKSPACE_AUTH[role].loginPath || pathname.startsWith(`${WORKSPACE_AUTH[role].loginPath}/`);

/**
 * Tujuan setelah masuk (`?next=`). Hanya path relatif di area yang SAMA dan bukan
 * halaman masuk itu sendiri; selain itu kembali ke beranda area.
 */
export function safeWorkspaceNext(role: WorkspaceRole, raw: unknown): string {
  const { homePath } = WORKSPACE_AUTH[role];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || !value.startsWith("/") || /^\/[\\/]/.test(value)) return homePath;

  let url: URL;
  try {
    url = new URL(value, "http://nusawis.local");
  } catch {
    return homePath;
  }
  if (url.origin !== "http://nusawis.local") return homePath;
  if (workspaceRoleForPath(url.pathname) !== role || isWorkspaceLoginPath(role, url.pathname)) return homePath;
  return `${url.pathname}${url.search}`;
}

/** /admin/masuk?next=... (tanpa parameter bila tujuannya beranda area). */
export function workspaceLoginHref(role: WorkspaceRole, next?: string) {
  const { loginPath, homePath } = WORKSPACE_AUTH[role];
  const target = safeWorkspaceNext(role, next);
  return target === homePath ? loginPath : `${loginPath}?next=${encodeURIComponent(target)}`;
}
