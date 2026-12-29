import type { WorkspaceNavItem } from "./workspace-navigation";

/** Rute Dashboard Usaha (Pemilik Usaha). */
export const PENGUSAHA_HOME = "/usaha-saya";

export const PENGUSAHA_ROUTES = {
  summary: PENGUSAHA_HOME,
  profile: "/usaha-saya/profil",
  products: "/usaha-saya/produk",
  gallery: "/usaha-saya/galeri",
  account: "/usaha-saya/akun",
  publicSite: "/",
  logout: "/login",
} as const;

export const PENGUSAHA_NAV: WorkspaceNavItem[] = [
  { label: "Ringkasan", href: PENGUSAHA_ROUTES.summary, icon: "grid" },
  { label: "Profil Usaha", href: PENGUSAHA_ROUTES.profile, icon: "list" },
  { label: "Produk/Jasa", href: PENGUSAHA_ROUTES.products, icon: "table" },
  { label: "Galeri Foto", href: PENGUSAHA_ROUTES.gallery, icon: "image" },
];

export const PENGUSAHA_SECONDARY_NAV: WorkspaceNavItem[] = [
  { label: "Kembali ke situs utama", href: PENGUSAHA_ROUTES.publicSite, icon: "arrowLeft" },
  { label: "Profil akun", href: PENGUSAHA_ROUTES.account, icon: "user" },
  { label: "Keluar", href: PENGUSAHA_ROUTES.logout, icon: "logout", kind: "logout" },
];
