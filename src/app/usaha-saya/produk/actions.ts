"use server";

import { revalidatePath } from "next/cache";
import { coerceBusinessProductInput, validateBusinessProductInput } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import {
  addBusinessProduct,
  deleteBusinessProduct,
  requireBusinessUser,
  updateBusinessProduct,
} from "@/services/pengusaha";
import type { BusinessProduct, BusinessProductInput, BusinessProductMutationResult, DeleteProductResult } from "@/types/pengusaha";
import { isUuid } from "@/utils/uuid";

const INVALID_ID = "Produk tidak valid.";

function revalidateProducts() {
  revalidatePath(PENGUSAHA_ROUTES.summary);
  revalidatePath(PENGUSAHA_ROUTES.products);
}

/** Validasi ulang di server (Server Action bisa dipanggil langsung), lalu simpan. */
async function saveProduct(
  request: unknown,
  save: (input: BusinessProductInput) => Promise<BusinessProduct>
): Promise<BusinessProductMutationResult> {
  const input = coerceBusinessProductInput(request);
  const errors = validateBusinessProductInput(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  try {
    const product = await save(input);
    revalidateProducts();
    return { ok: true, product };
  } catch (error) {
    return {
      ok: false,
      errors: error instanceof ApiError ? error.details : {},
      message: apiErrorMessage(error, "Produk gagal disimpan. Periksa koneksi lalu coba lagi."),
    };
  }
}

export async function addProductAction(request: unknown): Promise<BusinessProductMutationResult> {
  await requireBusinessUser();
  return saveProduct(request, addBusinessProduct);
}

export async function updateProductAction(request: { id: unknown; input: unknown }): Promise<BusinessProductMutationResult> {
  await requireBusinessUser();
  const { id } = request;
  if (!isUuid(id)) return { ok: false, errors: {}, message: INVALID_ID };
  return saveProduct(request.input, (input) => updateBusinessProduct(id, input));
}

export async function deleteProductAction(id: unknown): Promise<DeleteProductResult> {
  await requireBusinessUser();
  if (!isUuid(id)) return { ok: false, message: INVALID_ID };
  try {
    await deleteBusinessProduct(id);
    revalidateProducts();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, "Produk gagal dihapus. Periksa koneksi lalu coba lagi.") };
  }
}
