/**
 * Pemilih destinasi untuk Profil Usaha. Sumbernya katalog destinasi publik yang
 * sama dengan situs wisatawan; usaha sendiri (`warung-rasa-desa`) tidak
 * ditawarkan sebagai destinasi terkait.
 */
import { normalizeText } from "@/lib/public-explore";
import { getMockPublicDestinations } from "@/mocks/public/destinations";
import type { LinkableDestination } from "@/types/pengusaha";
import { MOCK_BUSINESS_SLUG } from "./constants";

function toLinkable(destination: ReturnType<typeof getMockPublicDestinations>[number]): LinkableDestination {
  return {
    id: destination.id,
    slug: destination.slug,
    name: destination.name,
    category: destination.category.name,
    district: destination.district.name,
    imageUrl: destination.imageUrl,
    imageAlt: destination.imageAlt,
  };
}

export function getMockLinkableDestinations(query?: string): LinkableDestination[] {
  const needle = query ? normalizeText(query) : "";
  return getMockPublicDestinations()
    .filter((destination) => destination.slug !== MOCK_BUSINESS_SLUG)
    .map(toLinkable)
    .filter(
      (destination) =>
        !needle ||
        normalizeText(`${destination.name} ${destination.category} ${destination.district}`).includes(needle)
    )
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

export function resolveMockLinkedDestination(id: string | null): LinkableDestination | null {
  if (!id) return null;
  const destination = getMockPublicDestinations().find((item) => item.id === id);
  return destination ? toLinkable(destination) : null;
}
