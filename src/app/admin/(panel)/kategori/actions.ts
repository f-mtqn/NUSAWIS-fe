"use server";

import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { refresh, revalidatePath } from "next/cache";
import {
  MASTER_LIMITS,
  coerceNameInput,
  coerceThresholdsInput,
  formatThresholdSummary,
  isValidId,
  validateNameInput,
  validateThresholdsInput,
} from "@/lib/admin-master-data";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import {
  createCategory,
  createDistrict,
  createFacility,
  deleteCategory,
  deleteDistrict,
  deleteFacility,
  getMasterData,
  updateCategory,
  updateCrowdThresholds,
  updateDistrict,
  updateFacility,
} from "@/services/admin";
import { ApiError } from "@/services/api";
import { apiErrorMessage } from "@/services/backend";
import type {
  MasterData,
  MasterDataFieldErrors,
  MasterDataMutationResult,
  MasterNameInput,
  ReferenceOption,
} from "@/types/admin";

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
  const message = apiErrorMessage(error, "Perubahan gagal disimpan. Periksa koneksi lalu coba lagi.");
  if (error instanceof ApiError) {
    if (error.status === 404) return { ok: false, reason: "not_found", message };
    // Nama bentrok / tidak valid menurut backend → tampil di bawah isian
    if (error.details.name) return { ok: false, reason: "validation", errors: { name: error.details.name } };
  }
  return { ok: false, reason: "error", message };
}

interface NameConfig {
  pick: (data: MasterData) => ReferenceOption[];
  label: string;
  limits: { min: number; max: number };
  create: (input: MasterNameInput) => Promise<void>;
  update: (id: string, input: MasterNameInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const CATEGORY: NameConfig = {
  pick: (data) => data.categories,
  label: "Kategori",
  limits: MASTER_LIMITS.categoryName,
  create: createCategory,
  update: updateCategory,
  remove: deleteCategory,
};

const DISTRICT: NameConfig = {
  pick: (data) => data.districts,
  label: "Kecamatan",
  limits: MASTER_LIMITS.districtName,
  create: createDistrict,
  update: updateDistrict,
  remove: deleteDistrict,
};

const FACILITY: NameConfig = {
  pick: (data) => data.facilities,
  label: "Fasilitas",
  limits: MASTER_LIMITS.facilityName,
  create: createFacility,
  update: updateFacility,
  remove: deleteFacility,
};

/** Tambah (tanpa id) atau ubah nama kategori / kecamatan / fasilitas. */
async function saveName(request: { id?: unknown; input: unknown }, config: NameConfig): Promise<MasterDataMutationResult> {
  const { id } = request;
  if (id !== undefined && !isValidId(id)) return INVALID_ID;
  const input = coerceNameInput(request.input);

  try {
    const rows = config.pick(await getMasterData());
    const current = rows.find((row) => row.id === id);
    if (id !== undefined && !current) return { ok: false, reason: "not_found", message: `${config.label} tidak ditemukan.` };

    const errors = validateNameInput(input, {
      label: `Nama ${config.label.toLowerCase()}`,
      limits: config.limits,
      otherNames: rows.filter((row) => row !== current).map((row) => row.name),
    });
    if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

    if (current) await config.update(current.id, input);
    else await config.create(input);
    revalidateAfterSave();
    return {
      ok: true,
      message: current
        ? `${config.label} ${current.name} diubah menjadi ${input.name}.`
        : `${config.label} ${input.name} ditambahkan.`,
    };
  } catch (error) {
    return toFailure(error);
  }
}

async function deleteName(request: { id: unknown }, config: NameConfig): Promise<MasterDataMutationResult> {
  if (!isValidId(request.id)) return INVALID_ID;
  try {
    const current = config.pick(await getMasterData()).find((row) => row.id === request.id);
    if (!current) return { ok: false, reason: "not_found", message: `${config.label} tidak ditemukan atau sudah dihapus.` };
    await config.remove(current.id);
    revalidateAfterSave();
    return { ok: true, message: `${config.label} ${current.name} dihapus.` };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveCategoryAction(request: { id?: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return saveName(request, CATEGORY);
}

export async function deleteCategoryAction(request: { id: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return deleteName(request, CATEGORY);
}

export async function saveDistrictAction(request: { id?: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return saveName(request, DISTRICT);
}

export async function deleteDistrictAction(request: { id: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return deleteName(request, DISTRICT);
}

export async function saveFacilityAction(request: { id?: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return saveName(request, FACILITY);
}

export async function deleteFacilityAction(request: { id: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return deleteName(request, FACILITY);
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
