/**
 * Data contoh (fiktif) area Pengelola Wisata: destinasi yang ditugaskan, identitas
 * publik, opsi fasilitas, dan rating. HANYA diimpor service layer / mock pengelola.
 *
 * Penugasan TIDAK disimpan di sini: dibaca dari store akun admin (Budi = adm-002,
 * ditugaskan ke dst-001 dan dst-018) agar selalu cocok dengan Kelola Akun & Peran.
 */
import { getMockAccountStore } from "@/mocks/admin/accounts";
import { getMockDestinationDetail } from "@/mocks/admin/destination-form";
import { getMockDestinationStore } from "@/mocks/admin/destinations";
import type { ReferenceOption } from "@/types/admin";
import type { AssignedDestination, ManagedDestination } from "@/types/pengelola";

/** Akun pengelola yang sedang login pada rancangan. */
export const MOCK_PENGELOLA_ACCOUNT_ID = "adm-002";
export const DEFAULT_DESTINATION_ID = "dst-001";

/** Fasilitas yang tampil di Update Info Wisata (sesuai desain). */
export const MOCK_FACILITY_OPTIONS: ReferenceOption[] = [
  { id: "parkir", name: "Parkir" },
  { id: "toilet", name: "Toilet" },
  { id: "musala", name: "Musala" },
  { id: "area-piknik", name: "Area piknik" },
  { id: "jalur-pejalan-kaki", name: "Jalur pejalan kaki" },
  { id: "tempat-makan", name: "Tempat makan" },
];

const IDENTITIES: Record<string, { categoryNote: string; district: string; address: string }> = {
  "dst-001": {
    categoryNote: "Taman rekreasi alam",
    district: "Kecamatan Aruna",
    address: "Jl. Lembah No. 12, Desa Aruna, Kabupaten ABC",
  },
  "dst-018": {
    categoryNote: "Danau dan taman rekreasi air",
    district: "Kecamatan Seroja",
    address: "Jl. Tepi Danau No. 3, Desa Seroja, Kabupaten ABC",
  },
};

/** Rating kumulatif contoh (sama dengan data publik untuk destinasi desain). */
const RATINGS: Record<string, { average: number; reviewCount: number }> = {
  "dst-001": { average: 4.6, reviewCount: 28 },
  "dst-018": { average: 4.5, reviewCount: 24 },
};

export function getMockAssignedDestinations(): AssignedDestination[] {
  const account = getMockAccountStore().find((a) => a.id === MOCK_PENGELOLA_ACCOUNT_ID);
  if (!account || account.role !== "PENGELOLA") return [];
  const store = getMockDestinationStore();
  return account.assignmentIds
    .map((id) => store.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .map((d) => ({ id: d.id, name: d.name }));
}

export const isMockAssignedDestination = (id: string) =>
  getMockAssignedDestinations().some((d) => d.id === id);

/** Destinasi + kapasitas (dari detail destinasi) + rating contoh. null bila tidak ada. */
export function getMockManagedDestination(id?: string): ManagedDestination | null {
  const assigned = getMockAssignedDestinations();
  const target = assigned.find((d) => d.id === id) ?? assigned.find((d) => d.id === DEFAULT_DESTINATION_ID) ?? assigned[0];
  if (!target) return null;

  const item = getMockDestinationStore().find((d) => d.id === target.id);
  if (!item) return null;

  const detail = getMockDestinationDetail(item);
  const identity = IDENTITIES[item.id];
  return {
    id: item.id,
    name: item.name,
    category: item.category.name,
    categoryNote: identity?.categoryNote ?? `Destinasi ${item.category.name.toLowerCase()}`,
    district: identity?.district ?? `Kecamatan ${item.district.name}`,
    address: identity?.address ?? item.address,
    capacity: detail.capacity,
    rating: RATINGS[item.id] ?? { average: 4.5, reviewCount: 12 },
  };
}
