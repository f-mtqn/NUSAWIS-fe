"use client";

import { useState } from "react";
import { setDestinationFavorite } from "@/services/public";

export function useFavoriteToggle(initialSlugs: string[], onNotice: (message: string) => void) {
  const [favorites, setFavorites] = useState(() => new Set(initialSlugs));
  const [busy, setBusy] = useState<ReadonlySet<string>>(() => new Set());

  const mark = (slug: string, favorite: boolean) => setFavorites((current) => withMember(current, slug, favorite));
  const markBusy = (slug: string, saving: boolean) => setBusy((current) => withMember(current, slug, saving));

  async function toggleFavorite({ id, slug, name }: { id: string; slug: string; name: string }) {
    if (busy.has(slug)) return;
    const wasFavorite = favorites.has(slug);
    markBusy(slug, true);
    mark(slug, !wasFavorite);
    try {
      const result = await setDestinationFavorite(id, !wasFavorite);
      mark(slug, result.is_favorite);
      onNotice(result.is_favorite ? `${name} ditambahkan ke favorit.` : `${name} dihapus dari favorit.`);
    } catch (error) {
      mark(slug, wasFavorite);
      onNotice(error instanceof Error ? error.message : "Gagal memperbarui favorit.");
    } finally {
      markBusy(slug, false);
    }
  }

  return { favorites, busy, toggleFavorite };
}

function withMember(current: ReadonlySet<string>, slug: string, member: boolean) {
  const next = new Set(current);
  if (member) next.add(slug);
  else next.delete(slug);
  return next;
}
