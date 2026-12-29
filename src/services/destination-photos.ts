/**
 * Foto destinasi. Dipanggil dari BROWSER (bukan Server Action): berkas dikirim langsung ke
 * backend lewat rewrite /api/v1 sehingga tidak terkena batas ukuran Server Action.
 */
import { apiSend, apiUpload } from "@/services/backend";
import type { BackendPhoto } from "@/types/backend";

const photosPath = (destinationId: string) => `/destinations/${encodeURIComponent(destinationId)}/photos`;

export const uploadDestinationPhoto = (destinationId: string, file: File, caption?: string) =>
  apiUpload<BackendPhoto>(photosPath(destinationId), file, { caption });

export const updateDestinationPhoto = (
  destinationId: string,
  photoId: string,
  changes: { caption?: string | null; sort_order?: number }
) => apiSend<BackendPhoto>(`${photosPath(destinationId)}/${photoId}`, "PATCH", changes);

export const deleteDestinationPhoto = (destinationId: string, photoId: string) =>
  apiSend<null>(`${photosPath(destinationId)}/${photoId}`, "DELETE");
