/**
 * Data contoh usaha Rani yang sudah disetujui: Warung Rasa Desa (`usa-087`).
 * Profil ini adalah representasi Dashboard Usaha; data pengajuan admin tidak
 * diubah. Destinasi/kategori selalu dibaca dari store masing-masing agar nama
 * yang tampil tetap mutakhir.
 */
import { getMockAccountStore } from "@/mocks/admin/accounts";
import { getMockMasterDataStore } from "@/mocks/admin/master-data";
import { toWibIso } from "@/mocks/admin/destinations";
import type { BusinessContext, BusinessPhoto, BusinessProfile } from "@/types/pengusaha";
import {
  MOCK_BUSINESS_ID,
  MOCK_BUSINESS_SLUG,
  MOCK_BUSINESS_UPDATED_AT,
  MOCK_LINKED_DESTINATION_ID,
  MOCK_PENGUSAHA_ACCOUNT_ID,
  MOCK_PENGUSAHA_CLOCK,
  PHOTO_IDS,
  unsplash,
} from "./constants";
import { resolveMockLinkedDestination } from "./destinations";

const BUSINESS_PHOTO: BusinessPhoto = {
  id: "foto-usaha-wr",
  url: unsplash(PHOTO_IDS.warung),
  alt: "Foto utama Warung Rasa Desa",
  fileName: "warung-rasa-desa.jpg",
  sizeBytes: 1_258_291,
  mimeType: "image/jpeg",
};

function resolveCategory(id: string) {
  const category = getMockMasterDataStore().categories.find((c) => c.id === id);
  return category ? { id: category.id, name: category.name } : { id, name: "Kuliner" };
}

function seedBusiness(): BusinessProfile {
  const owner = getMockAccountStore().find((account) => account.id === MOCK_PENGUSAHA_ACCOUNT_ID);
  return {
    id: MOCK_BUSINESS_ID,
    slug: MOCK_BUSINESS_SLUG,
    name: "Warung Rasa Desa",
    category: resolveCategory("kuliner"),
    description:
      "Masakan rumahan untuk pengunjung Taman Lembah Aruna dan warga sekitar. Menyediakan nasi lauk desa, paket makan keluarga, dan minuman tradisional.",
    address: "Jl. Lembah No. 10, Desa Aruna, Kabupaten ABC",
    contact: "08xx-xxxx-0303",
    district: "Aruna",
    owner: { id: owner?.id ?? MOCK_PENGUSAHA_ACCOUNT_ID, name: owner?.name ?? "Rani" },
    status: "APPROVED",
    approvedAt: "2026-10-22T10:00:00+07:00",
    destination: resolveMockLinkedDestination(MOCK_LINKED_DESTINATION_ID),
    photo: BUSINESS_PHOTO,
    updatedAt: MOCK_BUSINESS_UPDATED_AT,
  };
}

interface BusinessStore {
  business: BusinessProfile;
  clock: string;
}

const globalStore = globalThis as typeof globalThis & {
  __nusawisMockPengusahaBusiness?: BusinessStore;
};

function getStore(): BusinessStore {
  globalStore.__nusawisMockPengusahaBusiness ??= {
    business: seedBusiness(),
    clock: MOCK_PENGUSAHA_CLOCK,
  };
  return globalStore.__nusawisMockPengusahaBusiness;
}

export function getMockBusinessContext(): BusinessContext | null {
  const store = getStore();
  const account = getMockAccountStore().find((a) => a.id === MOCK_PENGUSAHA_ACCOUNT_ID);
  if (!account || account.role !== "USER") return null;

  return {
    profile: {
      id: account.id,
      name: account.name,
      role: "USER",
      approvedBusinessCount: 1,
    },
    business: {
      ...store.business,
      category: resolveCategory(store.business.category.id),
      owner: { id: account.id, name: account.name },
      destination: resolveMockLinkedDestination(store.business.destination?.id ?? null),
    },
  };
}

export function getMockBusinessProfile(): BusinessProfile | null {
  return getMockBusinessContext()?.business ?? null;
}

export interface SaveBusinessProfilePatch {
  name: string;
  categoryId: string;
  address: string;
  contact: string;
  description: string;
  destinationId: string | null;
  photo: BusinessPhoto | null;
}

export function saveMockBusinessProfile(patch: SaveBusinessProfilePatch): { savedAt: string } {
  const store = getStore();
  const savedAt = toWibIso(Date.parse(store.clock) + 60_000);
  store.clock = savedAt;
  store.business = {
    ...store.business,
    name: patch.name,
    category: resolveCategory(patch.categoryId),
    address: patch.address,
    contact: patch.contact,
    description: patch.description,
    destination: resolveMockLinkedDestination(patch.destinationId),
    photo: patch.photo,
    updatedAt: savedAt,
  };
  return { savedAt };
}
