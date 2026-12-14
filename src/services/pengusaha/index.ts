/**
 * Service layer Dashboard Usaha — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Saat ini memakai mock. Untuk beralih ke backend:
 *   1. isi NEXT_PUBLIC_API_URL dan set NEXT_PUBLIC_USE_MOCK=false
 *   2. sesuaikan path di PENGUSAHA_ENDPOINTS bila berbeda
 * Komponen UI dan halaman tidak perlu diubah.
 */
import { cache } from "react";
import type { ReferenceOption } from "@/types/admin";
import type {
  BusinessContext,
  BusinessDashboardSummary,
  BusinessGalleryData,
  BusinessGalleryPhoto,
  BusinessProductInput,
  BusinessProductsData,
  BusinessProfileInput,
  LinkableDestination,
  PengusahaProfile,
} from "@/types/pengusaha";
import { MOCK_PENGUSAHA_ACCOUNT_ID } from "@/mocks/pengusaha/constants";
import { getMockLinkableDestinations } from "@/mocks/pengusaha/destinations";
import { getMockGallery, saveMockGallery } from "@/mocks/pengusaha/gallery";
import {
  getMockBusinessContext,
  saveMockBusinessProfile,
} from "@/mocks/pengusaha/profile";
import {
  addMockProduct,
  deleteMockProduct,
  getMockProducts,
  updateMockProduct,
} from "@/mocks/pengusaha/products";
import { getMockMasterDataStore } from "@/mocks/admin/master-data";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false" || !process.env.NEXT_PUBLIC_API_URL;

export type PengusahaServiceSimulation = "empty" | "error" | "slow";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  return fetcher<T>(endpoint, { cache: "no-store", ...init });
}

const simulateWait = async (
  simulate: PengusahaServiceSimulation | undefined,
  ms = 350,
  label = "data usaha"
) => {
  await wait(simulate === "slow" ? 2_500 : ms);
  if (simulate === "error") throw new Error(`Gagal memuat ${label} (simulasi).`);
};

export const PENGUSAHA_ENDPOINTS = {
  context: "/business/me",
  summary: "/business/me/summary",
  profile: "/business/me/profile",
  categories: "/business/categories",
  destinations: (query?: string) =>
    `/business/destinations${query ? `?${new URLSearchParams({ q: query })}` : ""}`,
  products: "/business/me/products",
  product: (id: string) => `/business/me/products/${encodeURIComponent(id)}`,
  gallery: "/business/me/gallery",
} as const;

export const getPengusahaProfile = cache(async (): Promise<PengusahaProfile> => {
  if (USE_MOCK) {
    const context = getMockBusinessContext();
    return (
      context?.profile ?? {
        id: MOCK_PENGUSAHA_ACCOUNT_ID,
        name: "Rani",
        role: "USER",
        approvedBusinessCount: 1,
      }
    );
  }
  return apiFetch<PengusahaProfile>(PENGUSAHA_ENDPOINTS.profile);
});

/** Profil + usaha untuk header/banner kepemilikan (tanpa simulasi). */
export async function getBusinessContext(): Promise<BusinessContext | null> {
  if (USE_MOCK) return getMockBusinessContext();
  try {
    return await apiFetch<BusinessContext>(PENGUSAHA_ENDPOINTS.context);
  } catch {
    return null;
  }
}

/** Jumlah produk/foto + status untuk kartu ringkasan. */
export async function getBusinessSummary(
  simulate?: PengusahaServiceSimulation
): Promise<BusinessDashboardSummary> {
  if (!USE_MOCK) return apiFetch<BusinessDashboardSummary>(PENGUSAHA_ENDPOINTS.summary);

  await simulateWait(simulate, 400, "ringkasan usaha");
  const context = getMockBusinessContext();
  if (!context) throw new Error("NOT_FOUND: Usaha tidak ditemukan atau belum disetujui.");

  const statusLabel = context.business.status === "APPROVED" ? "Disetujui" : "Menunggu";
  const statusCaption = context.business.status === "APPROVED" ? "Sudah diterbitkan" : "Belum diterbitkan";

  if (simulate === "empty") {
    return {
      metrics: { products: 0, photos: 0, statusLabel, statusCaption },
      updatedAt: context.business.updatedAt,
    };
  }

  return {
    metrics: {
      products: getMockProducts().items.length,
      photos: getMockGallery().items.length,
      statusLabel,
      statusCaption,
    },
    updatedAt: context.business.updatedAt,
  };
}

/** Enam kategori tetap dari data dasar admin. */
export async function getBusinessCategories(): Promise<ReferenceOption[]> {
  if (!USE_MOCK) return apiFetch<ReferenceOption[]>(PENGUSAHA_ENDPOINTS.categories);
  return getMockMasterDataStore().categories.map(({ id, name }) => ({ id, name }));
}

export async function getLinkableDestinations(query?: string): Promise<LinkableDestination[]> {
  if (!USE_MOCK) return apiFetch<LinkableDestination[]>(PENGUSAHA_ENDPOINTS.destinations(query));
  return getMockLinkableDestinations(query);
}

/** Opsi form Profil; simulasi dipakai agar skeleton/error Profil teruji. */
export async function getBusinessProfileOptions(
  simulate?: PengusahaServiceSimulation
): Promise<{ categories: ReferenceOption[]; destinations: LinkableDestination[] }> {
  if (!USE_MOCK) {
    return {
      categories: await apiFetch<ReferenceOption[]>(PENGUSAHA_ENDPOINTS.categories),
      destinations: await apiFetch<LinkableDestination[]>(PENGUSAHA_ENDPOINTS.destinations()),
    };
  }

  await simulateWait(simulate, 300, "opsi profil usaha");
  return {
    categories: await getBusinessCategories(),
    destinations: await getLinkableDestinations(),
  };
}

export async function saveBusinessProfile(input: BusinessProfileInput): Promise<{ savedAt: string }> {
  if (!USE_MOCK) {
    return apiFetch<{ savedAt: string }>(PENGUSAHA_ENDPOINTS.profile, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }

  await wait(600);
  return saveMockBusinessProfile({
    name: input.name,
    categoryId: input.categoryId,
    address: input.address,
    contact: input.contact,
    description: input.description,
    destinationId: input.destinationId,
    photo: input.photo,
  });
}

/* ---------- Produk/Jasa ---------- */

export async function getBusinessProducts(
  simulate?: PengusahaServiceSimulation
): Promise<BusinessProductsData> {
  if (!USE_MOCK) return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.products);

  await simulateWait(simulate, 350, "daftar produk");
  if (simulate === "empty") return { items: [], updatedAt: "" };
  return getMockProducts();
}

export async function addBusinessProduct(input: BusinessProductInput): Promise<BusinessProductsData> {
  if (!USE_MOCK) {
    return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.products, {
      method: "POST",
      body: JSON.stringify(input),
    });
  }
  await wait(500);
  return addMockProduct(input);
}

export async function updateBusinessProduct(
  id: string,
  input: BusinessProductInput
): Promise<BusinessProductsData> {
  if (!USE_MOCK) {
    return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.product(id), {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }
  await wait(500);
  return updateMockProduct(id, input);
}

export async function deleteBusinessProduct(id: string): Promise<BusinessProductsData> {
  if (!USE_MOCK) {
    return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.product(id), { method: "DELETE" });
  }
  await wait(450);
  return deleteMockProduct(id);
}

/* ---------- Galeri Foto ---------- */

export async function getBusinessGallery(
  simulate?: PengusahaServiceSimulation
): Promise<BusinessGalleryData> {
  if (!USE_MOCK) return apiFetch<BusinessGalleryData>(PENGUSAHA_ENDPOINTS.gallery);

  await simulateWait(simulate, 350, "galeri foto");
  if (simulate === "empty") return { items: [], updatedAt: "" };
  return getMockGallery();
}

export async function saveBusinessGallery(items: BusinessGalleryPhoto[]): Promise<BusinessGalleryData> {
  if (!USE_MOCK) {
    return apiFetch<BusinessGalleryData>(PENGUSAHA_ENDPOINTS.gallery, {
      method: "PUT",
      body: JSON.stringify({ items }),
    });
  }
  await wait(600);
  return saveMockGallery(items);
}
