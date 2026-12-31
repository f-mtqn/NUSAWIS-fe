import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  WORKSPACE_AREA_HEADER,
  isWorkspaceLoginPath,
  isWorkspaceRole,
  workspaceCookieName,
  workspaceLoginHref,
  workspaceRoleForPath,
  type WorkspaceRole,
} from "@/lib/workspace-auth";

function withWorkspaceSession(request: NextRequest, role: WorkspaceRole) {
  const token = request.cookies.get(workspaceCookieName(role))?.value;
  if (token) request.cookies.set(SESSION_COOKIE_NAME, token);
  else request.cookies.delete(SESSION_COOKIE_NAME);
  return NextResponse.next({ request: { headers: new Headers(request.headers) } });
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    const area = request.headers.get(WORKSPACE_AREA_HEADER);
    return isWorkspaceRole(area) ? withWorkspaceSession(request, area) : NextResponse.next();
  }

  const role = workspaceRoleForPath(pathname);
  if (!role) return NextResponse.next();

  if (isWorkspaceLoginPath(role, pathname) || request.cookies.get(workspaceCookieName(role))?.value) {
    return withWorkspaceSession(request, role);
  }
  return NextResponse.redirect(new URL(workspaceLoginHref(role, `${pathname}${search}`), request.url));
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/pengelola", "/pengelola/:path*", "/api/v1/:path*"],
};
