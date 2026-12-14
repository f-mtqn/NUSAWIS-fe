import type { BadgeTone } from "@/components/ui/StatusBadge";
import { formatRupiah } from "@/utils/format";
import type { CrowdLevel, PriceRange, PublicCategoryId } from "@/types/public";
import { EXPLORE_PATH, buildExploreHref } from "./public-explore";

/** Rute situs publik. Satu tempat agar tautan Beranda, Navbar, dan Footer konsisten. */
export const PUBLIC_ROUTES = {
  home: "/",
  explore: EXPLORE_PATH,
  recommendations: "/rekomendasi",
  personalRecommendations: "/rekomendasi/personal",
  login: "/login",
  register: "/register",
} as const;

/** /jelajahi?q=...&kategori=... (deep link dari Beranda; parameter kosong diabaikan) */
export function exploreHref(params: { q?: string; kategori?: PublicCategoryId } = {}) {
  return buildExploreHref({ search: params.q, categoryIds: params.kategori ? [params.kategori] : [] });
}

export const destinationHref = (slug: string) => `/destinasi/${encodeURIComponent(slug)}`;

/* ---------- Tingkat keramaian ---------- */

/** Simbol selalu menyertai warna & teks (tidak bergantung warna saja). */
export type CrowdSymbol = "empty" | "half" | "full";

export const CROWD_LEVEL_META: Record<CrowdLevel, { label: string; tone: BadgeTone; symbol: CrowdSymbol; hint: string }> = {
  SEPI: { label: "SEPI", tone: "success", symbol: "empty", hint: "Pengunjung sedikit" },
  SEDANG: { label: "SEDANG", tone: "warning", symbol: "half", hint: "Pengunjung cukup banyak" },
  RAMAI: { label: "RAMAI", tone: "danger", symbol: "full", hint: "Pengunjung padat" },
};

export const CROWD_LEVEL_ORDER: CrowdLevel[] = ["SEPI", "SEDANG", "RAMAI"];

/* ---------- Format tampilan publik ---------- */

const ratingFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Rp15.000 — sumber tunggal ada di utils/format, diekspor ulang untuk pemanggil lama. */
export { formatRupiah };

/** Rp15.000–Rp25.000 (atau satu harga bila min = max, "Gratis" bila 0) */
export function formatPriceRange({ min, max }: PriceRange) {
  if (max === 0) return "Gratis";
  return min === max ? formatRupiah(min) : `${formatRupiah(min)}–${formatRupiah(max)}`;
}

/** 4,6 */
export const formatRating = (n: number) => ratingFmt.format(n);

/** "10 menit lalu" relatif terhadap `reference` (keduanya ISO) agar SSR & klien sama. */
export function formatRelativeTime(iso: string, reference: string) {
  const minutes = Math.max(0, Math.round((Date.parse(reference) - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
}
