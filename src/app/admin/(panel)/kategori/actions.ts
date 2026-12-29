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
  createFacility,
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

/** Ubah nama kategori / kecamatan / fasilitas. */
async function saveName(
  request: { id: unknown; input: unknown },
  config: {
    pick: (data: MasterData) => ReferenceOption[];
    label: string;
    limits: { min: number; max: number };
    save: (id: string, input: MasterNameInput) => Promise<void>;
  }
): Promise<MasterDataMutationResult> {
  if (!isValidId(request.id)) return INVALID_ID;
  const input = coerceNameInput(request.input);

  try {
    const rows = config.pick(await getMasterData());
    const current = rows.find((row) => row.id === request.id);
    if (!current) return { ok: false, reason: "not_found", message: `${config.label} tidak ditemukan.` };

    const errors = validateNameInput(input, {
      label: `Nama ${config.label.toLowerCase()}`,
      limits: config.limits,
      otherNames: rows.filter((row) => row.id !== current.id).map((row) => row.name),
    });
    if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

    await config.save(current.id, input);
    revalidateAfterSave();
    return { ok: true, message: `${config.label} ${current.name} diubah menjadi ${input.name}.` };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveCategoryAction(request: { id: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return saveName(request, {
    pick: (data) => data.categories,
    label: "Kategori",
    limits: MASTER_LIMITS.categoryName,
    save: updateCategory,
  });
}

export async function saveDistrictAction(request: { id: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  return saveName(request, {
    pick: (data) => data.districts,
    label: "Kecamatan",
    limits: MASTER_LIMITS.districtName,
    save: updateDistrict,
  });
}

/** Tambah (tanpa id) atau ubah fasilitas. */
export async function saveFacilityAction(request: { id?: unknown; input: unknown }): Promise<MasterDataMutationResult> {
  await requireWorkspaceSession("admin");
  if (request.id !== undefined) {
    return saveName(
      { id: request.id, input: request.input },
      { pick: (data) => data.facilities, label: "Fasilitas", limits: MASTER_LIMITS.facilityName, save: updateFacility }
    );
  }
  const input = coerceNameInput(request.input);

  try {
    const { facilities } = await getMasterData();
    const errors = validateNameInput(input, {
      label: "Nama fasilitas",
      limits: MASTER_LIMITS.facilityName,
      otherNames: facilities.map((f) => f.name),
    });
    if (hasErrors(errors)) return { ok: false, reason: "validation", errors };

    await createFacility(input);
    revalidateAfterSave();
    return { ok: true, message: `Fasilitas ${input.name} ditambahkan.` };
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
