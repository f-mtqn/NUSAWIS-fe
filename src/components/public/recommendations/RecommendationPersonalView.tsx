"use client";

import Link from "next/link";
import { useState } from "react";
import NoticeToast from "@/components/public/NoticeToast";
import PublicIcon from "@/components/public/PublicIcon";
import { EmptyState } from "@/components/ui/States";
import {
  formatCategoryBreakdown,
  PERSONAL_CATEGORY_QUOTA,
} from "@/lib/public-recommendations";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import { setDestinationFavorite } from "@/services/public";
import type { PersonalRecommendation, PersonalRecommendationsData } from "@/types/public";
import { cn } from "@/utils/cn";
import RecommendationRankCard from "./RecommendationRankCard";
import RecommendationReasonDialog from "./RecommendationReasonDialog";

/** Halaman 10 rekomendasi personal untuk sesi masuk. */
export default function RecommendationPersonalView({ data }: { data: PersonalRecommendationsData }) {
  const [favorites, setFavorites] = useState(() => new Set(data.profile.favoriteSlugs));
  const [reasonTarget, setReasonTarget] = useState<PersonalRecommendation | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busySlug, setBusySlug] = useState<string | null>(null);

  const favoriteCount = favorites.size;
  const ratingCount = data.profile.ratings.length;
  const hasItems = data.items.length > 0;
  const hasProfile = data.profile.favoriteSlugs.length + ratingCount > 0;
  const withinQuota = data.categories.every((item) => item.count <= item.quota);

  function markFavorite(slug: string, favorite: boolean) {
    setFavorites((current) => {
      const next = new Set(current);
      if (favorite) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }

  /** Simpan favorit ke backend; tampilan dikembalikan kalau gagal. */
  async function toggleFavorite(recommendation: PersonalRecommendation) {
    if (busySlug) return;
    const { id, slug, name } = recommendation.destination;
    const wasFavorite = favorites.has(slug);
    setBusySlug(slug);
    markFavorite(slug, !wasFavorite);
    try {
      const result = await setDestinationFavorite(id, !wasFavorite);
      markFavorite(slug, result.is_favorite);
      setToast(result.is_favorite ? `${name} ditambahkan ke favorit.` : `${name} dihapus dari favorit.`);
    } catch (error) {
      markFavorite(slug, wasFavorite);
      setToast(error instanceof Error ? error.message : "Gagal memperbarui favorit.");
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={PUBLIC_ROUTES.home} className="rounded transition-colors hover:text-primary">
          Beranda
        </Link>
        <span aria-hidden="true" className="mx-1.5">
          /
        </span>
        <span className="text-ink">Rekomendasi Personal</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {hasItems ? `${data.items.length} pilihan untuk Anda` : "Pilihan untuk Anda"}
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
          Rekomendasi personal berdasarkan favorit dan rating Anda di Kabupaten ABC.
        </p>
      </div>

      <div
        className="mt-6 flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary-soft/50 px-4 py-3 text-sm leading-relaxed text-ink/80"
        role="status"
        aria-live="polite"
      >
        <PublicIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        {hasProfile ? (
          <p>
            Dipersonalisasi dari <span className="font-semibold text-ink">{favoriteCount} favorit</span> dan{" "}
            <span className="font-semibold text-ink">{ratingCount} rating</span> Anda. Peringkat menunjukkan
            urutan rekomendasi, bukan skor kualitas atau rata-rata bintang.
          </p>
        ) : (
          <p>
            Anda belum punya favorit atau rating, jadi pilihan ini masih umum: berdasarkan kualitas, keramaian,
            dan popularitas. Simpan favorit atau beri rating agar rekomendasinya lebih sesuai.
          </p>
        )}
      </div>

      <section aria-labelledby="rekomendasi-personal-title" className="mt-8">
        <div>
          <h2 id="rekomendasi-personal-title" className="text-2xl font-semibold tracking-tight text-ink">
            {data.items.length} rekomendasi
            {withinQuota && ` · Maksimal ${PERSONAL_CATEGORY_QUOTA} per kategori`}
          </h2>
          {data.categories.length > 0 && (
            <p className="mt-1 text-sm text-muted">{formatCategoryBreakdown(data.categories)}</p>
          )}
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            Skor kualitas: 0–100. Rating bintang adalah rata-rata ulasan pengunjung. Gunakan{" "}
            <span className="font-medium text-ink">&ldquo;Mengapa direkomendasikan&rdquo;</span> untuk melihat
            pertimbangannya.
          </p>
        </div>

        {hasItems ? (
          <>
            <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
              {data.items.map((recommendation) => {
                const wide = recommendation.rank === 10;
                return (
                  <li
                    key={recommendation.destination.id}
                    className={cn(wide && "sm:col-span-2 xl:col-span-3")}
                  >
                    <RecommendationRankCard
                      recommendation={recommendation}
                      favorite={favorites.has(recommendation.destination.slug)}
                      wide={wide}
                      onToggleFavorite={() => void toggleFavorite(recommendation)}
                      onExplain={() => setReasonTarget(recommendation)}
                    />
                  </li>
                );
              })}
            </ul>

            <p className="mt-7 border-t border-slate-200/70 pt-5 text-sm text-muted">
              Menampilkan seluruh peringkat 1–{data.items.length} dari {data.items.length} rekomendasi
              personal.
            </p>
          </>
        ) : (
          <EmptyState
            className="mt-5 rounded-2xl py-12"
            icon={<PublicIcon name="sparkle" className="h-8 w-8" />}
            title="Belum ada rekomendasi personal"
            description="Simpan favorit dan beri rating pada destinasi untuk membangun rekomendasi yang lebih sesuai."
            action={
              <Link href={PUBLIC_ROUTES.recommendations} className="font-semibold text-primary hover:underline">
                Lihat rekomendasi umum
              </Link>
            }
          />
        )}
      </section>

      {reasonTarget && (
        <RecommendationReasonDialog
          recommendation={reasonTarget}
          favorite={favorites.has(reasonTarget.destination.slug)}
          onClose={() => setReasonTarget(null)}
        />
      )}
      <NoticeToast message={toast} onDismiss={() => setToast(null)} />
    </article>
  );
}
