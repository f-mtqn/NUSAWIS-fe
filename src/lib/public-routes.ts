import type { BadgeTone } from "@/components/ui/StatusBadge";
import { formatRupiah } from "@/utils/format";
import type { CrowdLevel, PriceRange, PublicCategoryId } from "@/types/public";
import { EXPLORE_PATH, buildExploreHref } from "./public-explore";

export const PUBLIC_ROUTES = {
  home: "/",
  explore: EXPLORE_PATH,
  recommendations: "/rekomendasi",
  personalRecommendations: "/rekomendasi/personal",
  favorites: "/favorit",
  login: "/login",
  register: "/register",
} as const;

const WISATAWAN_REDIRECT_PREFIXES = [
  PUBLIC_ROUTES.explore,
  "/destinasi",
  PUBLIC_ROUTES.recommendations,
  PUBLIC_ROUTES.favorites,
  "/itinerary",
  "/profil",
  "/usaha-saya",
] as const;

export function safeWisatawanRedirect(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || !value.startsWith("/") || /^\/[\\/]/.test(value)) {
    return PUBLIC_ROUTES.home;
  }

  let url: URL;
  try {
    url = new URL(value, "http://nusawis.local");
  } catch {
    return PUBLIC_ROUTES.home;
  }
  if (url.origin !== "http://nusawis.local") return PUBLIC_ROUTES.home;

  const { pathname } = url;
  const allowed =
    pathname === PUBLIC_ROUTES.home ||
    WISATAWAN_REDIRECT_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  return allowed ? `${pathname}${url.search}` : PUBLIC_ROUTES.home;
}

export function authHref(base: typeof PUBLIC_ROUTES.login | typeof PUBLIC_ROUTES.register, redirectTo: string) {
  const target = safeWisatawanRedirect(redirectTo);
  return target === PUBLIC_ROUTES.home ? base : `${base}?redirect=${encodeURIComponent(target)}`;
}

const LOGIN_REASONS: [prefix: string, reason: string][] = [
  [PUBLIC_ROUTES.favorites, "Masuk dulu untuk melihat destinasi favorit Anda."],
  [PUBLIC_ROUTES.personalRecommendations, "Masuk dulu untuk melihat rekomendasi personal Anda."],
  ["/itinerary", "Masuk dulu untuk membuat dan melihat itinerary Anda."],
  ["/profil", "Masuk dulu untuk membuka profil Anda."],
  ["/usaha-saya", "Masuk dulu untuk membuka Usaha Saya."],
];

export const loginReason = (redirectTo: string) =>
  LOGIN_REASONS.find(([prefix]) => redirectTo === prefix || redirectTo.startsWith(`${prefix}/`))?.[1];

export function exploreHref(params: { q?: string; kategori?: PublicCategoryId } = {}) {
  return buildExploreHref({ search: params.q, categoryId: params.kategori });
}

export const destinationHref = (slug: string) => `/destinasi/${encodeURIComponent(slug)}`;

/* ---------- Tingkat keramaian ---------- */

export type CrowdSymbol = "empty" | "half" | "full";

export const CROWD_LEVEL_META: Record<CrowdLevel, { label: string; tone: BadgeTone; symbol: CrowdSymbol; hint: string }> = {
  SEPI: { label: "SEPI", tone: "success", symbol: "empty", hint: "Pengunjung sedikit" },
  SEDANG: { label: "SEDANG", tone: "warning", symbol: "half", hint: "Pengunjung cukup banyak" },
  RAMAI: { label: "RAMAI", tone: "danger", symbol: "full", hint: "Pengunjung padat" },
};

export const CROWD_LEVEL_ORDER: CrowdLevel[] = ["SEPI", "SEDANG", "RAMAI"];

/* ---------- Format tampilan publik ---------- */

const ratingFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export { formatRupiah };

export function formatPriceRange({ min, max }: PriceRange) {
  if (max === 0) return "Gratis";
  return min === max ? formatRupiah(min) : `${formatRupiah(min)}–${formatRupiah(max)}`;
}

export const formatRating = (n: number) => ratingFmt.format(n);

export function formatRelativeTime(iso: string, reference: string) {
  const minutes = Math.max(0, Math.round((Date.parse(reference) - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
}
