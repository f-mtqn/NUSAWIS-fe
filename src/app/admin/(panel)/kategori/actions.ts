"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import {
  coerceCategoryInput,
  coerceDistrictInput,
  coerceFacilityInput,
  coerceThresholdsInput,
  formatThresholdSummary,
  isValidId,
  validateCategoryInput,
  validateDistrictInput,
  validateFacilityInput,
  validateThresholdsInput,
} from "@/lib/admin-master-data";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  createFacility,
  deleteFacility,
  getMasterData,
  updateCategory,
  updateCrowdThresholds,
  updateDistrict,
  updateFacility,
} from "@/services/admin";
import type { MasterDataFieldErrors, MasterDataMutationResult } from "@/types/admin";

/*
 * Server Action Kelola Kategori & Data Dasar.
 * Input selalu disanitasi & divalidasi ulang di server (Server Action bisa dipanggil
 * langsung), memakai validator yang sama dengan form di klien.
 */

const INVALID_ID: MasterDataMutationResult = { ok: false, reason: "not_found", message: "Data yang diubah tidak valid." };

const hasErrors = (errors: MasterDataFieldErrors) => Object.keys(errors).length > 0;

/** Halaman lain yang menampilkan nama kategori/kecamatan/fasilitas ikut disegarkan. */
function revalidateAfterSave() {
  revalidatePath(ADMIN_ROUTES.destinations);
  revalidatePath(ADMIN_ROUTES.destinationForm);
  revalidatePath(ADMIN_ROUTES.summary);
  revalidatePath(ADMIN_ROUTES.history);
  refresh();
}

function toFailure(error: unknown): MasterDataMutationResult {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("NOT_FOUND:")) return { ok: false, reason: "not_found", message: message.slice(10).trim() };
  if (message.startsWith("IN_USE:")) return { ok: false, reason: "in_use", message: message.slice(7).trim() };
  return { ok: false, reason: "error", message: "Perubahan gagal disimpan. Periksa koneksi lalu coba lagi." };
}

export async function saveCategoryAction(request: { id: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isValidId(request.id)) return INVALID_ID;
  const input = coerceCategoryInput(request.input);
  const errors = validateCategoryInput(input);
  if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

  try {
    const { categories } = await getMasterData();
    const category = categories.find((c) => c.id === request.id);
    if (!category) return { ok: false, reason: "not_found", message: "Kategori tidak ditemukan." };
    await updateCategory(category.id, input);
    revalidateAfterSave();
    return { ok: true, message: `Deskripsi kategori ${category.name} diperbarui.` };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveDistrictAction(request: { id: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isValidId(request.id)) return INVALID_ID;
  const input = coerceDistrictInput(request.input);

  try {
    const { districts, regionBounds } = await getMasterData();
    const district = districts.find((d) => d.id === request.id);
    if (!district) return { ok: false, reason: "not_found", message: "Kecamatan tidak ditemukan." };

    const errors = validateDistrictInput(input, {
      bounds: regionBounds,
      otherNames: districts.filter((d) => d.id !== district.id).map((d) => d.name),
    });
    if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

    await updateDistrict(district.id, input);
    revalidateAfterSave();
    const renamed = district.name !== input.name;
    return {
      ok: true,
      message: renamed
        ? `Kecamatan ${district.name} diubah menjadi ${input.name}; ${district.usageCount} destinasi ikut diperbarui.`
        : `Data Kecamatan ${input.name} diperbarui.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}

/** Tambah (tanpa id) atau ubah fasilitas. */
export async function saveFacilityAction(request: { id?: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  if (request.id !== undefined && !isValidId(request.id)) return INVALID_ID;
  const id = request.id as string | undefined;
  const input = coerceFacilityInput(request.input);

  try {
    const { facilities } = await getMasterData();
    const current = id ? facilities.find((f) => f.id === id) : undefined;
    if (id && !current) return { ok: false, reason: "not_found", message: "Fasilitas tidak ditemukan atau sudah dihapus." };

    const errors = validateFacilityInput(input, {
      otherNames: facilities.filter((f) => f.id !== id).map((f) => f.name),
    });
    if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

    if (current) await updateFacility(current.id, input);
    else await createFacility(input);
    revalidateAfterSave();

    const state = input.active ? "aktif" : "nonaktif";
    return {
      ok: true,
      message: current
        ? `Fasilitas ${input.name} diperbarui (${state}).`
        : `Fasilitas ${input.name} ditambahkan (${state}).`,
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function deleteFacilityAction(request: { id: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  if (!isValidId(request.id)) return INVALID_ID;
  try {
    const { facilities } = await getMasterData();
    const facility = facilities.find((f) => f.id === request.id);
    if (!facility) return { ok: false, reason: "not_found", message: "Fasilitas tidak ditemukan atau sudah dihapus." };
    await deleteFacility(facility.id);
    revalidateAfterSave();
    return { ok: true, message: `Fasilitas ${facility.name} dihapus.` };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveThresholdsAction(request: { input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  const input = coerceThresholdsInput(request.input);
  const errors = validateThresholdsInput(input);
  if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

  try {
    await updateCrowdThresholds(input);
    revalidateAfterSave();
    return { ok: true, message: `Ambang keramaian diperbarui: ${formatThresholdSummary(input)}.` };
  } catch (error) {
    return toFailure(error);
  }
}
