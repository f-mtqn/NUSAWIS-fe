import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  isWorkspaceLoginPath,
  workspaceLoginHref,
  workspaceRoleForPath,
} from "@/lib/workspace-auth";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const role = workspaceRoleForPath(pathname);
  if (!role) return NextResponse.next();

  if (isWorkspaceLoginPath(role, pathname)) return NextResponse.next();

  if (request.cookies.get(SESSION_COOKIE_NAME)?.value) return NextResponse.next();
  return NextResponse.redirect(new URL(workspaceLoginHref(role, `${pathname}${search}`), request.url));
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/pengelola", "/pengelola/:path*"],
};
