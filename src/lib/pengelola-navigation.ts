import type { WorkspaceNavItem } from "./workspace-navigation";
import { findActiveWorkspaceNavHref } from "./workspace-navigation";
import { WORKSPACE_AUTH } from "./workspace-auth";

/** Rute area Pengelola Wisata — satu tempat agar tautan sidebar & kartu konsisten. */
export const PENGELOLA_HOME = "/pengelola";

export const PENGELOLA_ROUTES = {
  summary: PENGELOLA_HOME,
  visitors: "/pengelola/input-pengunjung",
  info: "/pengelola/update-info",
  verification: "/pengelola/verifikasi-usaha",
  statistics: "/pengelola/statistik",
  profile: "/pengelola/profil",
  publicSite: "/",
  /** Halaman masuk privat pengelola (bukan /login Wisatawan); tujuan setelah keluar. */
  logout: WORKSPACE_AUTH.pengelola.loginPath,
} as const;

/** Item navigasi area pengelola (bentuk sama dengan area kerja lain). */
export type PengelolaNavItem = WorkspaceNavItem;

/** Menu utama sidebar pengelola. */
export const PENGELOLA_NAV: PengelolaNavItem[] = [
  { label: "Ringkasan", href: PENGELOLA_ROUTES.summary, icon: "grid" },
  { label: "Input Pengunjung", href: PENGELOLA_ROUTES.visitors, icon: "list" },
  { label: "Update Info Wisata", href: PENGELOLA_ROUTES.info, icon: "table" },
  { label: "Verifikasi Usaha", href: PENGELOLA_ROUTES.verification, icon: "check" },
  { label: "Statistik", href: PENGELOLA_ROUTES.statistics, icon: "chart" },
];

/** Tautan sekunder di bawah menu utama. */
export const PENGELOLA_SECONDARY_NAV: PengelolaNavItem[] = [
  { label: "Kembali ke situs utama", href: PENGELOLA_ROUTES.publicSite, icon: "arrowLeft" },
  { label: "Profil akun", href: PENGELOLA_ROUTES.profile, icon: "user" },
  { label: "Keluar", href: PENGELOLA_ROUTES.logout, icon: "logout", kind: "logout" },
];

/** Item aktif = kecocokan terpanjang (root /pengelola tidak ikut aktif di subhalaman). */
export function findActivePengelolaNavHref(pathname: string, items: PengelolaNavItem[] = PENGELOLA_NAV) {
  return findActiveWorkspaceNavHref(pathname, items, PENGELOLA_HOME);
}
