"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/services/api";
import {
  parseItineraryCreateInput,
  parseItineraryGenerateInput,
  parseItineraryRegenerateInput,
  parseItineraryRenameInput,
  parseItinerarySaveInput,
} from "@/lib/public-itinerary";
import {
  createPublicItinerary,
  deletePublicItinerary,
  generatePublicItinerary,
  regeneratePublicItinerary,
  renamePublicItinerary,
  rerollPublicItineraryStop,
  updatePublicItinerary,
} from "@/services/public";
import type { ItineraryMutationResult } from "@/types/public";

/*
 * Server Action itinerary. Semua input divalidasi ulang di server karena
 * Server Action bisa dipanggil langsung tanpa melewati UI.
 */

/** Nama field backend -> nama field form frontend. */
const FIELD_NAMES: Record<string, string> = {
  title: "title",
  start_date: "startDate",
  end_date: "endDate",
  num_people: "participants",
  budget_limit: "budget",
  pace: "pace",
  category_ids: "categoryIds",
};

function toFailure(error: unknown): ItineraryMutationResult {
  if (error instanceof ApiError) {
    if (error.status === 401) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
    if (error.status === 404) return { ok: false, message: error.message || "Itinerary tidak ditemukan." };
    if (error.status >= 400 && error.status < 500) {
      const fieldErrors: Record<string, string> = {};
      const other: string[] = [];
      for (const [field, text] of Object.entries(error.details)) {
        const name = FIELD_NAMES[field];
        if (name) fieldErrors[name] = text;
        else other.push(text);
      }
      // 422 tanpa field yang dikenali (mis. jadwal bentrok): tampilkan pesan spesifiknya.
      const message = other.length > 0 ? other[0] : error.message;
      return { ok: false, message, fieldErrors };
    }
  }
  return { ok: false, message: "Perubahan gagal disimpan. Periksa koneksi lalu coba lagi." };
}

function revalidateItinerary(slug?: string) {
  revalidatePath("/itinerary");
  if (slug) revalidatePath(`/itinerary/${slug}`);
}

export async function createItineraryAction(input: unknown): Promise<ItineraryMutationResult> {
  const parsed = parseItineraryCreateInput(input);
  if (!parsed.ok) return parsed;

  try {
    const itinerary = await createPublicItinerary(parsed.value);
    revalidateItinerary(itinerary.slug);
    return {
      ok: true,
      message: `Itinerary "${itinerary.title}" dibuat.`,
      itinerary,
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function saveItineraryAction(id: unknown, input: unknown): Promise<ItineraryMutationResult> {
  if (typeof id !== "string" || !id) return { ok: false, message: "Itinerary tidak valid." };
  const parsed = parseItinerarySaveInput(input);
  if (!parsed.ok) return parsed;

  try {
    const itinerary = await updatePublicItinerary(id, parsed.value);
    revalidateItinerary(itinerary.slug);
    return { ok: true, message: "Itinerary tersimpan.", itinerary };
  } catch (error) {
    return toFailure(error);
  }
}

export async function renameItineraryAction(input: unknown): Promise<ItineraryMutationResult> {
  const parsed = parseItineraryRenameInput(input);
  if (!parsed.ok) return parsed;

  try {
    const itinerary = await renamePublicItinerary(parsed.value.id, parsed.value.title);
    revalidateItinerary(itinerary.slug);
    return { ok: true, message: "Judul itinerary diperbarui.", itinerary };
  } catch (error) {
    return toFailure(error);
  }
}

export async function deleteItineraryAction(id: unknown): Promise<ItineraryMutationResult> {
  if (typeof id !== "string" || !id) return { ok: false, message: "Itinerary tidak valid." };

  try {
    await deletePublicItinerary(id);
    revalidateItinerary();
    return { ok: true, message: "Itinerary dihapus." };
  } catch (error) {
    return toFailure(error);
  }
}

/* ---------- Itinerary cerdas ---------- */

export async function generateItineraryAction(input: unknown): Promise<ItineraryMutationResult> {
  const parsed = parseItineraryGenerateInput(input);
  if (!parsed.ok) return parsed;

  try {
    const { itinerary, notes } = await generatePublicItinerary(parsed.value);
    revalidateItinerary(itinerary.slug);
    return { ok: true, message: `Itinerary "${itinerary.title}" disusun otomatis.`, itinerary, notes };
  } catch (error) {
    return toFailure(error);
  }
}

export async function regenerateItineraryAction(id: unknown, input: unknown): Promise<ItineraryMutationResult> {
  if (typeof id !== "string" || !id) return { ok: false, message: "Itinerary tidak valid." };
  const parsed = parseItineraryRegenerateInput(input);
  if (!parsed.ok) return parsed;

  try {
    const { itinerary, notes } = await regeneratePublicItinerary(id, parsed.value);
    revalidateItinerary(itinerary.slug);
    return { ok: true, message: "Itinerary diacak ulang.", itinerary, notes };
  } catch (error) {
    return toFailure(error);
  }
}

export async function rerollStopAction(id: unknown, itemId: unknown): Promise<ItineraryMutationResult> {
  if (typeof id !== "string" || !id) return { ok: false, message: "Itinerary tidak valid." };
  if (typeof itemId !== "number" || !Number.isInteger(itemId) || itemId <= 0) {
    return { ok: false, message: "Simpan itinerary dulu sebelum mengganti destinasi ini." };
  }

  try {
    const { itinerary } = await rerollPublicItineraryStop(id, itemId);
    revalidateItinerary(itinerary.slug);
    return { ok: true, message: "Destinasi diganti.", itinerary };
  } catch (error) {
    return toFailure(error);
  }
}
