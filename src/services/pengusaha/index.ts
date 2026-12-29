/**
 * Service Dashboard Usaha (server): satu-satunya tempat halaman & Server Action usaha
 * mengambil data dari backend (/api/v1/businesses/me*). Unggah/hapus foto berjalan dari
 * browser, lihat ./photos.
 */
import { cache } from "react";
import { redirect } from "next/navigation";
import { PENGUSAHA_HOME } from "@/lib/pengusaha-navigation";
import { PUBLIC_ROUTES, authHref } from "@/lib/public-routes";
import { ApiError } from "@/services/api";
import { getMe, getMyBusiness } from "@/services/auth";
import { apiGet, apiSend, toOption } from "@/services/backend";
import type { ReferenceOption } from "@/types/admin";
import type { UserOut } from "@/types/auth";
import type { BackendBusinessDashboard, BackendCategoryCount, BackendPhoto, BackendProduct } from "@/types/backend";
import type {
  BusinessAccess,
  BusinessContext,
  BusinessGalleryPhoto,
  BusinessProduct,
  BusinessProductInput,
  BusinessProfileInput,
} from "@/types/pengusaha";

const MINE = "/businesses/me";
const productPath = (id: string) => `${MINE}/products/${encodeURIComponent(id)}`;

/* ---------- Sesi & hak akses ---------- */

/** Pemilik sesi menurut backend; tanpa sesi → /login lalu kembali ke Dashboard Usaha. */
export const requireBusinessUser = cache(async (): Promise<UserOut> => {
  let user: UserOut | null;
  try {
    user = await getMe();
  } catch (error) {
    // 403 = akun dinonaktifkan; alasan lengkapnya tampil saat mencoba masuk
    if (!(error instanceof ApiError && error.status === 403)) throw error;
    user = null;
  }
  if (!user) redirect(authHref(PUBLIC_ROUTES.login, PENGUSAHA_HOME));
  return user;
});

function toContext(d: BackendBusinessDashboard, user: UserOut): BusinessContext {
  const { business: b, destination } = d;
  return {
    business: {
      id: b.id,
      name: b.name,
      category: toOption(b.category),
      description: b.description ?? "",
      address: b.address ?? "",
      contact: b.contact ?? "",
      ownerName: user.name,
      status: b.status,
      approvedAt: b.reviewed_at,
      destination: destination && {
        id: destination.id,
        slug: destination.slug,
        name: destination.name,
        published: destination.status === "PUBLISHED",
        views30d: destination.views_30d,
      },
    },
    counts: { products: d.product_count, photos: d.photo_count },
  };
}

/** Usaha yang disetujui, atau status pengajuan terakhir bila dashboard belum terbuka (403). */
export const getBusinessAccess = cache(async (): Promise<BusinessAccess> => {
  const user = await requireBusinessUser();
  try {
    return { ok: true, context: toContext(await apiGet<BackendBusinessDashboard>(`${MINE}/dashboard`), user) };
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 403)) throw error;
  }
  const latest = user.role === "USER" ? await getMyBusiness() : null;
  return {
    ok: false,
    submission: latest && { name: latest.name, status: latest.status, rejectReason: latest.reject_reason },
  };
});

/* ---------- Profil ---------- */

export const getBusinessCategories = async (): Promise<ReferenceOption[]> =>
  (await apiGet<BackendCategoryCount[]>("/categories")).map(toOption);

/** Simpan profil; hanya field yang berubah yang dikirim agar riwayat audit tetap bersih. */
export async function saveBusinessProfile(input: BusinessProfileInput): Promise<void> {
  const { business: current } = await apiGet<BackendBusinessDashboard>(`${MINE}/dashboard`);
  const payload: Record<string, unknown> = {
    name: input.name,
    category_id: Number(input.categoryId),
    address: input.address || null,
    contact: input.contact || null,
    description: input.description || null,
  };
  const before: Record<string, unknown> = { ...current, category_id: current.category.id };
  const changes = Object.fromEntries(Object.entries(payload).filter(([key, value]) => (before[key] || null) !== value));
  if (Object.keys(changes).length > 0) await apiSend(MINE, "PATCH", changes);
}

/* ---------- Produk/Jasa ---------- */

const toProduct = (p: BackendProduct): BusinessProduct => ({
  id: p.id,
  name: p.name,
  description: p.description ?? "",
  price: p.price,
  photoUrl: p.photo_url ?? undefined,
});

const toProductPayload = (input: BusinessProductInput) => ({ ...input, description: input.description || null });

export const getBusinessProducts = async () => (await apiGet<BackendProduct[]>(`${MINE}/products`)).map(toProduct);

export const addBusinessProduct = async (input: BusinessProductInput) =>
  toProduct(await apiSend<BackendProduct>(`${MINE}/products`, "POST", toProductPayload(input)));

export const updateBusinessProduct = async (id: string, input: BusinessProductInput) =>
  toProduct(await apiSend<BackendProduct>(productPath(id), "PATCH", toProductPayload(input)));

export const deleteBusinessProduct = (id: string) => apiSend<null>(productPath(id), "DELETE");

/* ---------- Galeri Foto ---------- */

export const getBusinessPhotos = async (): Promise<BusinessGalleryPhoto[]> =>
  (await apiGet<BackendPhoto[]>(`${MINE}/photos`)).map((p) => ({
    id: String(p.id),
    url: p.url,
    caption: p.caption ?? "",
    sortOrder: p.sort_order,
  }));
