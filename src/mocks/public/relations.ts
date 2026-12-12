/**
 * Relasi destinasi publik: "Usaha terkait" dan "Wisata serupa".
 *
 * Destinasi pada desain memakai daftar kurasi. Destinasi lain memakai aturan
 * deterministik (kecamatan/kategori + rating) supaya semua slug mendapat isi.
 *
 * HANYA diimpor oleh service layer (src/services/public).
 */
import type { PublicDestination } from "@/types/public";

/** Usaha (kategori lain) di sekitar destinasi. Urutan dipertahankan. */
export const MOCK_RELATED_SLUGS: Record<string, string[]> = {
  "taman-lembah-aruna": ["warung-rasa-desa", "kedai-pagi-aruna", "wisma-aruna"],
};

/** Destinasi kategori yang sama. Urutan dipertahankan. */
export const MOCK_SIMILAR_SLUGS: Record<string, string[]> = {
  "taman-lembah-aruna": ["danau-seroja", "bukit-cakrawala", "kebun-wana-asri"],
};

const byRating = (a: PublicDestination, b: PublicDestination) =>
  b.rating - a.rating || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name, "id");

const unique = (list: PublicDestination[]) => {
  const seen = new Set<string>();
  return list.filter((destination) => {
    if (seen.has(destination.slug)) return false;
    seen.add(destination.slug);
    return true;
  });
};

function resolveCurated(slugs: string[] | undefined, all: PublicDestination[]) {
  if (!slugs) return null;
  return slugs.flatMap((slug) => all.filter((destination) => destination.slug === slug));
}

/** Tiga usaha lain di kecamatan yang sama, lalu dilengkapi dari luar kecamatan. */
export function getMockRelatedDestinations(destination: PublicDestination, all: PublicDestination[]) {
  const curated = resolveCurated(MOCK_RELATED_SLUGS[destination.slug], all);
  if (curated) return curated.slice(0, 3);

  const candidates = all.filter(
    (item) => item.slug !== destination.slug && item.category.id !== destination.category.id
  );
  const nearby = candidates.filter((item) => item.district.id === destination.district.id).sort(byRating);
  const others = candidates.filter((item) => item.district.id !== destination.district.id).sort(byRating);
  return unique([...nearby, ...others]).slice(0, 3);
}

/** Tiga destinasi kategori yang sama, diutamakan dari kecamatan yang sama. */
export function getMockSimilarDestinations(destination: PublicDestination, all: PublicDestination[]) {
  const curated = resolveCurated(MOCK_SIMILAR_SLUGS[destination.slug], all);
  if (curated) return curated.slice(0, 3);

  const candidates = all.filter(
    (item) => item.slug !== destination.slug && item.category.id === destination.category.id
  );
  const nearby = candidates.filter((item) => item.district.id === destination.district.id).sort(byRating);
  const others = candidates.filter((item) => item.district.id !== destination.district.id).sort(byRating);
  return unique([...nearby, ...others]).slice(0, 3);
}
