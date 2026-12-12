import { EXPLORE_PRICE_SCALE, buildExploreHref } from "@/lib/public-explore";
import { CROWD_LEVEL_META, formatRupiah } from "@/lib/public-routes";
import type { ExploreFilterOptions, ExploreFilters } from "@/types/public";

/**
 * Teks ringkasan filter di atas hasil, mis.
 * "Semua kategori · Semua kecamatan · Semua harga" (bawaan) atau
 * "Kuliner, Akomodasi · Kec. Aruna · Maks. Rp150.000 · Parkir · SEPI · Rating 4,5+".
 * Tiga bagian pertama selalu ada; sisanya hanya bila aktif.
 */
export function summarizeFilters(filters: ExploreFilters, options: ExploreFilterOptions): string {
  const name = <T extends { id: string; name: string }>(list: T[], id: string) => list.find((x) => x.id === id)?.name ?? id;
  const district = filters.districtId ? name(options.districts, filters.districtId) : undefined;

  const parts = [
    filters.categoryIds.length > 0
      ? filters.categoryIds.map((id) => name(options.categories, id)).join(", ")
      : "Semua kategori",
    district ? `Kec. ${district}` : "Semua kecamatan",
    filters.maxPrice !== undefined ? `Maks. ${formatRupiah(filters.maxPrice)}` : "Semua harga",
  ];
  if (filters.facilityIds.length > 0) parts.push(filters.facilityIds.map((id) => name(options.facilities, id)).join(", "));
  if (filters.crowdLevels.length > 0) parts.push(filters.crowdLevels.map((l) => CROWD_LEVEL_META[l].label).join(", "));
  if (filters.minRating) {
    parts.push(`Rating ${options.ratings.find((r) => r.value === filters.minRating)?.label ?? filters.minRating}`);
  }
  return parts.join(" · ");
}

export interface FilterChip {
  key: string;
  label: string;
  /** URL tanpa filter ini (halaman → 1) */
  removeHref: string;
}

/** Chip yang bisa dihapus satu per satu. Kata kunci tidak dijadikan chip (diubah lewat kotak cari). */
export function buildFilterChips(filters: ExploreFilters, options: ExploreFilterOptions, simulate?: string): FilterChip[] {
  const href = (next: Partial<ExploreFilters>) => buildExploreHref({ ...filters, ...next }, { simulate });
  const name = <T extends { id: string; name: string }>(list: T[], id: string) => list.find((x) => x.id === id)?.name ?? id;
  const chips: FilterChip[] = [];

  for (const id of filters.categoryIds) {
    chips.push({
      key: `kategori-${id}`,
      label: name(options.categories, id),
      removeHref: href({ categoryIds: filters.categoryIds.filter((x) => x !== id) }),
    });
  }
  if (filters.districtId) {
    chips.push({
      key: "kecamatan",
      label: `Kec. ${name(options.districts, filters.districtId)}`,
      removeHref: href({ districtId: undefined }),
    });
  }
  if (filters.maxPrice !== undefined && filters.maxPrice < EXPLORE_PRICE_SCALE.max) {
    chips.push({ key: "harga", label: `Maks. ${formatRupiah(filters.maxPrice)}`, removeHref: href({ maxPrice: undefined }) });
  }
  for (const id of filters.facilityIds) {
    chips.push({
      key: `fasilitas-${id}`,
      label: name(options.facilities, id),
      removeHref: href({ facilityIds: filters.facilityIds.filter((x) => x !== id) }),
    });
  }
  for (const level of filters.crowdLevels) {
    chips.push({
      key: `keramaian-${level}`,
      label: CROWD_LEVEL_META[level].label,
      removeHref: href({ crowdLevels: filters.crowdLevels.filter((x) => x !== level) }),
    });
  }
  if (filters.minRating) {
    chips.push({
      key: "rating",
      label: `Rating ${options.ratings.find((r) => r.value === filters.minRating)?.label ?? filters.minRating}`,
      removeHref: href({ minRating: undefined }),
    });
  }
  return chips;
}
