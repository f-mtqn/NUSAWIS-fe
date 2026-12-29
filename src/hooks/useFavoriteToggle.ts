"use client";

import { useState } from "react";
import { setDestinationFavorite } from "@/services/public";

/**
 * Daftar slug favorit di layar + simpan ke backend. Tampilan berubah lebih dulu dan
 * dikembalikan bila backend menolak. `onNotice` menerima pesan untuk pengguna.
 */
export function useFavoriteToggle(initialSlugs: string[], onNotice: (message: string) => void) {
  const [favorites, setFavorites] = useState(() => new Set(initialSlugs));
  const [busySlug, setBusySlug] = useState<string | null>(null);

  function mark(slug: string, favorite: boolean) {
    setFavorites((current) => {
      const next = new Set(current);
      if (favorite) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }

  async function toggleFavorite({ id, slug, name }: { id: string; slug: string; name: string }) {
    if (busySlug) return;
    const wasFavorite = favorites.has(slug);
    setBusySlug(slug);
    mark(slug, !wasFavorite);
    try {
      const result = await setDestinationFavorite(id, !wasFavorite);
      mark(slug, result.is_favorite);
      onNotice(result.is_favorite ? `${name} ditambahkan ke favorit.` : `${name} dihapus dari favorit.`);
    } catch (error) {
      mark(slug, wasFavorite);
      onNotice(error instanceof Error ? error.message : "Gagal memperbarui favorit.");
    } finally {
      setBusySlug(null);
    }
  }

  return { favorites, toggleFavorite };
}
