"use client";

import Link from "next/link";
import { useState } from "react";
import NoticeToast from "@/components/public/NoticeToast";
import PublicIcon from "@/components/public/PublicIcon";
import DestinationCard from "@/components/public/destination/DestinationCard";
import Spinner from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/States";
import { useFavoriteToggle } from "@/hooks/useFavoriteToggle";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import type { FavoritesData } from "@/types/public";
import { cn } from "@/utils/cn";

export default function FavoritesView({ data }: { data: FavoritesData }) {
  const [toast, setToast] = useState<string | null>(null);
  const { favorites, busy, toggleFavorite } = useFavoriteToggle(
    data.items.map((item) => item.slug),
    setToast
  );

  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Favorit saya</h1>
      <p className="mt-2 text-[15px] text-muted sm:text-base" aria-live="polite">
        {favorites.size} destinasi tersimpan. Favorit ikut menentukan rekomendasi personal Anda.
      </p>

      {data.unavailable.length > 0 && (
        <p className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-surface px-4 py-3 text-sm text-muted">
          <PublicIcon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Sedang tidak tersedia untuk umum: {data.unavailable.join(", ")}.</span>
        </p>
      )}

      {data.items.length > 0 ? (
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {data.items.map((destination) => {
            const favorite = favorites.has(destination.slug);
            const saving = busy.has(destination.slug);
            return (
              <li key={destination.id} className="relative">
                <DestinationCard
                  destination={destination}
                  sizes="(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
                />
                <button
                  type="button"
                  aria-pressed={favorite}
                  aria-label={`Favorit: ${destination.name}`}
                  onClick={() => void toggleFavorite(destination)}
                  disabled={saving}
                  aria-busy={saving || undefined}
                  className={cn(
                    "absolute right-5 top-5 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    favorite ? "text-primary" : "text-muted"
                  )}
                >
                  {saving ? (
                    <Spinner className="h-5 w-5" />
                  ) : (
                    <PublicIcon name="heart" className="h-5 w-5" fill={favorite ? "currentColor" : "none"} strokeWidth={1.9} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          className="mt-6 rounded-2xl py-12"
          icon={<PublicIcon name="heart" className="h-8 w-8" />}
          title="Belum ada favorit"
          description="Buka halaman destinasi lalu tekan tombol Favorit untuk menyimpannya di sini."
          action={
            <Link href={PUBLIC_ROUTES.explore} className="font-semibold text-primary hover:underline">
              Jelajahi destinasi
            </Link>
          }
        />
      )}

      <NoticeToast message={toast} onDismiss={() => setToast(null)} />
    </article>
  );
}
