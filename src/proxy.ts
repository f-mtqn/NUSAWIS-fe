import { NextResponse, type NextRequest } from "next/server";
import {
  isWorkspaceLoginPath,
  workspaceCookieName,
  workspaceLoginHref,
  workspaceRoleForPath,
} from "@/lib/workspace-auth";

/**
 * Penjaga cepat (optimistic) area Admin & Pengelola: hanya memeriksa keberadaan
 * cookie sesi, BUKAN keabsahannya. Validasi sesi & peran ke backend ada di
 * requireWorkspaceSession (profil shell, setiap halaman panel, setiap Server Action).
 * Area publik, /login, dan /usaha-saya tidak tersentuh (lihat matcher).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const role = workspaceRoleForPath(pathname);
  if (!role) return NextResponse.next();

  // Halaman masuk selalu terbuka. Pengalihan "sudah masuk" dilakukan halaman itu
  // sendiri dengan validasi penuh, agar cookie basi tidak memicu loop pengalihan.
  if (isWorkspaceLoginPath(role, pathname)) return NextResponse.next();

  if (request.cookies.get(workspaceCookieName(role))?.value) return NextResponse.next();
  return NextResponse.redirect(new URL(workspaceLoginHref(role, `${pathname}${search}`), request.url));
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/pengelola", "/pengelola/:path*"],
};
