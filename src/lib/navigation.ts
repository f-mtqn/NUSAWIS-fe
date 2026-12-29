export type NavLink = { label: string; href: string };

export const NAV_LINKS: NavLink[] = [
  { label: "Beranda", href: "/" },
  { label: "Jelajahi", href: "/jelajahi" },
  { label: "Rekomendasi", href: "/rekomendasi" },
  { label: "Masuk", href: "/login" },
  { label: "Daftar", href: "/register" },
];

/** Navigasi setelah masuk. */
export const AUTH_NAV_LINKS: NavLink[] = [
  { label: "Beranda", href: "/" },
  { label: "Jelajahi", href: "/jelajahi" },
  { label: "Rekomendasi", href: "/rekomendasi/personal" },
  { label: "Favorit", href: "/favorit" },
  { label: "Itinerary", href: "/itinerary" },
  { label: "Usaha Saya", href: "/usaha-saya" },
];
