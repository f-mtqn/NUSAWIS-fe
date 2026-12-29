/**
 * Foto usaha & produk. Dipanggil dari BROWSER (bukan Server Action): berkas dikirim langsung
 * ke backend lewat rewrite /api/v1 sehingga tidak terkena batas ukuran Server Action.
 */
import { apiSend, apiUpload } from "@/services/backend";
import type { BackendPhoto, BackendProduct } from "@/types/backend";

export const uploadBusinessPhoto = (file: File, fields: { caption?: string; sort_order: number }) =>
  apiUpload<BackendPhoto>("/businesses/me/photos", file, fields);

export const deleteBusinessPhoto = (id: string) =>
  apiSend<null>(`/businesses/me/photos/${encodeURIComponent(id)}`, "DELETE");

/** Menggantikan foto produk yang lama. */
export const uploadProductPhoto = (productId: string, file: File) =>
  apiUpload<BackendProduct>(`/businesses/me/products/${encodeURIComponent(productId)}/photo`, file);
