"use server";

import { revalidatePath } from "next/cache";
import {
  coerceBusinessProductInput,
  validateBusinessProductInput,
} from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import {
  addBusinessProduct,
  deleteBusinessProduct,
  updateBusinessProduct,
} from "@/services/pengusaha";
import type { BusinessProductMutationResult } from "@/types/pengusaha";

const isProductId = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 64 && /^prd-[a-z0-9-]+$/i.test(value);

function toFailure(error: unknown): BusinessProductMutationResult {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("NOT_FOUND:")) {
    return { ok: false, errors: {}, message: message.slice(10).trim() };
  }
  return { ok: false, errors: {}, message: "Produk gagal disimpan. Periksa koneksi lalu coba lagi." };
}

/** Tambah produk; input divalidasi ulang di server. */
export async function addProductAction(request: unknown): Promise<BusinessProductMutationResult> {
  const parsed = coerceBusinessProductInput(request);
  if (!parsed.ok) return { ok: false, errors: parsed.errors, message: parsed.message };
  const errors = validateBusinessProductInput(parsed.input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    const data = await addBusinessProduct(parsed.input);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.products);
    return { ok: true, ...data };
  } catch (error) {
    return toFailure(error);
  }
}

/** Ubah produk; id dan input divalidasi ulang. */
export async function updateProductAction(request: {
  id: unknown;
  input: unknown;
}): Promise<BusinessProductMutationResult> {
  if (!isProductId(request.id)) return { ok: false, errors: {}, message: "Produk tidak valid." };
  const parsed = coerceBusinessProductInput(request.input);
  if (!parsed.ok) return { ok: false, errors: parsed.errors, message: parsed.message };
  const errors = validateBusinessProductInput(parsed.input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    const data = await updateBusinessProduct(request.id, parsed.input);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.products);
    return { ok: true, ...data };
  } catch (error) {
    return toFailure(error);
  }
}

/** Hapus produk; kegagalan NOT_FOUND dikembalikan sebagai pesan. */
export async function deleteProductAction(id: unknown): Promise<BusinessProductMutationResult> {
  if (!isProductId(id)) return { ok: false, errors: {}, message: "Produk tidak valid." };
  try {
    const data = await deleteBusinessProduct(id);
    revalidatePath(PENGUSAHA_ROUTES.summary);
    revalidatePath(PENGUSAHA_ROUTES.products);
    return { ok: true, ...data };
  } catch (error) {
    return toFailure(error);
  }
}
