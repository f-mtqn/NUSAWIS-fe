"use server";

import { revalidatePath } from "next/cache";
import {
  parseItineraryCreateInput,
  parseItineraryRenameInput,
  parseItinerarySaveInput,
} from "@/lib/public-itinerary";
import {
  createPublicItinerary,
  deletePublicItinerary,
  renamePublicItinerary,
  updatePublicItinerary,
} from "@/services/public";
import type { ItineraryMutationResult } from "@/types/public";

/*
 * Server Action itinerary. Semua input divalidasi ulang di server karena
 * Server Action bisa dipanggil langsung tanpa melewati UI.
 */

function toFailure(error: unknown): ItineraryMutationResult {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("NOT_FOUND:")) {
    return { ok: false, message: message.slice("NOT_FOUND:".length).trim() || "Itinerary tidak ditemukan." };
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
