export type WorkspaceRole = "admin" | "pengelola";

export interface WorkspaceAuthConfig {
  basePath: `/${string}`;
  loginPath: `/${string}`;
  homePath: `/${string}`;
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

export const SESSION_COOKIE_NAME = "access_token";
export const WORKSPACE_AREA_HEADER = "x-nusawis-area";

export const workspaceCookieName = (role: WorkspaceRole) => `${SESSION_COOKIE_NAME}_${role}`;

export const isWorkspaceRole = (value: unknown): value is WorkspaceRole =>
  typeof value === "string" && Object.hasOwn(WORKSPACE_AUTH, value);

export function workspaceRoleForPath(pathname: string): WorkspaceRole | null {
  for (const role of Object.keys(WORKSPACE_AUTH) as WorkspaceRole[]) {
    const { basePath } = WORKSPACE_AUTH[role];
    if (pathname === basePath || pathname.startsWith(`${basePath}/`)) return role;
  }
  return null;
}

export const isWorkspaceLoginPath = (role: WorkspaceRole, pathname: string) =>
  pathname === WORKSPACE_AUTH[role].loginPath || pathname.startsWith(`${WORKSPACE_AUTH[role].loginPath}/`);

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

export function workspaceLoginHref(role: WorkspaceRole, next?: string) {
  const { loginPath, homePath } = WORKSPACE_AUTH[role];
  const target = safeWorkspaceNext(role, next);
  return target === homePath ? loginPath : `${loginPath}?next=${encodeURIComponent(target)}`;
}
