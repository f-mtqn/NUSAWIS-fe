"use server";

import { revalidatePath } from "next/cache";
import { coerceBusinessGallery } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { saveBusinessGallery } from "@/services/pengusaha";
import type { SaveBusinessGalleryResult } from "@/types/pengusaha";

/**
 * Simpan seluruh galeri (urutan, foto baru, dan penghapusan) setelah validasi
 * id unik, keterangan, batas jumlah, serta tipe/ukuran setiap foto.
 */
export async function saveBusinessGalleryAction(request: unknown): Promise<SaveBusinessGalleryResult> {
  const parsed = coerceBusinessGallery(request);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  try {
    const data = await saveBusinessGallery(parsed.items);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.gallery);
    return { ok: true, ...data };
  } catch {
    return { ok: false, message: "Galeri gagal disimpan. Periksa koneksi lalu coba lagi." };
  }
}
