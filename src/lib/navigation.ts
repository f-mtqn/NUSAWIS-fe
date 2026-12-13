export type NavLink = { label: string; href: string; soon?: boolean };

export const NAV_LINKS: NavLink[] = [
  { label: "Beranda", href: "/" },
  { label: "Jelajahi", href: "/jelajahi" },
  { label: "Rekomendasi", href: "/rekomendasi" },
  { label: "Masuk", href: "/login" },
  { label: "Daftar", href: "/register" },
];

/** Navigasi sesi masuk (mock). Favorit & Usaha Saya belum punya halaman. */
export const AUTH_NAV_LINKS: NavLink[] = [
  { label: "Beranda", href: "/" },
  { label: "Jelajahi", href: "/jelajahi" },
  { label: "Rekomendasi", href: "/rekomendasi/personal" },
  { label: "Favorit", href: "/favorit", soon: true },
  { label: "Itinerary", href: "/itinerary" },
  { label: "Usaha Saya", href: "/usaha-saya", soon: true },
];

export const AUTH_DEMO_NAME = "Rani";