/**
 * Service layer area Pengusaha — SATU-SATUNYA tempat yang tahu sumber data.
 *
 * Semua data diambil dari backend NUSAWIS (/api/v1). Endpoint area ini belum dibuat di
 * backend, jadi halaman menampilkan error state sampai backend menyediakannya.
 * Sesuaikan path di *_ENDPOINTS bila backend memakai path berbeda.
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


export type PengusahaServiceSimulation = "empty" | "error" | "slow";

async function apiFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const { fetcher } = await import("@/services/api");
  // Path di *_ENDPOINTS relatif terhadap prefix API backend.
  return fetcher<T>(`/api/v1${endpoint}`, { cache: "no-store", ...init });
}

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
  return apiFetch<PengusahaProfile>(PENGUSAHA_ENDPOINTS.profile);
});

/** Profil + usaha untuk header/banner kepemilikan (tanpa simulasi). */
export async function getBusinessContext(): Promise<BusinessContext | null> {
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
  return apiFetch<BusinessDashboardSummary>(PENGUSAHA_ENDPOINTS.summary);
}

/** Enam kategori tetap dari data dasar admin. */
export async function getBusinessCategories(): Promise<ReferenceOption[]> {
  return apiFetch<ReferenceOption[]>(PENGUSAHA_ENDPOINTS.categories);
}

export async function getLinkableDestinations(query?: string): Promise<LinkableDestination[]> {
  return apiFetch<LinkableDestination[]>(PENGUSAHA_ENDPOINTS.destinations(query));
}

/** Opsi form Profil; simulasi dipakai agar skeleton/error Profil teruji. */
export async function getBusinessProfileOptions(
  simulate?: PengusahaServiceSimulation
): Promise<{ categories: ReferenceOption[]; destinations: LinkableDestination[] }> {
      return {
      categories: await apiFetch<ReferenceOption[]>(PENGUSAHA_ENDPOINTS.categories),
      destinations: await apiFetch<LinkableDestination[]>(PENGUSAHA_ENDPOINTS.destinations()),
    };
  
}

export async function saveBusinessProfile(input: BusinessProfileInput): Promise<{ savedAt: string }> {
      return apiFetch<{ savedAt: string }>(PENGUSAHA_ENDPOINTS.profile, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  
}

/* ---------- Produk/Jasa ---------- */

export async function getBusinessProducts(
  simulate?: PengusahaServiceSimulation
): Promise<BusinessProductsData> {
  return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.products);
}

export async function addBusinessProduct(input: BusinessProductInput): Promise<BusinessProductsData> {
      return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.products, {
      method: "POST",
      body: JSON.stringify(input),
    });
  
}

export async function updateBusinessProduct(
  id: string,
  input: BusinessProductInput
): Promise<BusinessProductsData> {
      return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.product(id), {
      method: "PUT",
      body: JSON.stringify(input),
    });
  
}

export async function deleteBusinessProduct(id: string): Promise<BusinessProductsData> {
      return apiFetch<BusinessProductsData>(PENGUSAHA_ENDPOINTS.product(id), { method: "DELETE" });
  
}

/* ---------- Galeri Foto ---------- */

export async function getBusinessGallery(
  simulate?: PengusahaServiceSimulation
): Promise<BusinessGalleryData> {
  return apiFetch<BusinessGalleryData>(PENGUSAHA_ENDPOINTS.gallery);
}

export async function saveBusinessGallery(items: BusinessGalleryPhoto[]): Promise<BusinessGalleryData> {
      return apiFetch<BusinessGalleryData>(PENGUSAHA_ENDPOINTS.gallery, {
      method: "PUT",
      body: JSON.stringify({ items }),
    });
  
}
