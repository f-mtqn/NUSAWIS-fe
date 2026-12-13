"use client";

import Link from "next/link";
import { useState } from "react";
import DestinationCard from "@/components/public/destination/DestinationCard";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { EmptyState } from "@/components/ui/States";
import {
  filterGeneralRecommendations,
  getGeneralFilterMeta,
} from "@/lib/public-recommendations";
import { PUBLIC_ROUTES } from "@/lib/public-routes";
import type { DestinationCardItem, GeneralRecommendationFilter } from "@/types/public";
import RecommendationFilterChips from "./RecommendationFilterChips";
import RecommendationSignInCard from "./RecommendationSignInCard";

/** Halaman rekomendasi umum untuk tamu. */
export default function RecommendationGeneralView({
  items,
  catalogSize,
}: {
  items: DestinationCardItem[];
  catalogSize: number;
}) {
  const [filter, setFilter] = useState<GeneralRecommendationFilter>("all");
  const filtered = filterGeneralRecommendations(items, filter);
  const meta = getGeneralFilterMeta(filter);

  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={PUBLIC_ROUTES.home} className="rounded transition-colors hover:text-primary">
          Beranda
        </Link>
        <span aria-hidden="true" className="mx-1.5">
          /
        </span>
        <span className="text-ink">Rekomendasi</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Rekomendasi untuk dijelajahi
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
          Pilihan umum wisata dan layanan di Kabupaten ABC. Daftar ini sama untuk semua tamu, bukan hasil
          personal.
        </p>
      </div>

      <RecommendationSignInCard />

      <section aria-labelledby="pilihan-umum-title" className="mt-10 border-t border-slate-200/70 pt-8">
        <div className="flex flex-col gap-1">
          <h2 id="pilihan-umum-title" className="text-2xl font-semibold tracking-tight text-ink">
            Pilihan umum Kabupaten ABC
          </h2>
          <p className="text-sm text-muted" aria-live="polite">
            {items.length === 0
              ? "Belum ada rekomendasi umum."
              : `${filtered.length} rekomendasi · ${meta.description}`}
          </p>
        </div>

        <div className="mt-4">
          <RecommendationFilterChips value={filter} onChange={setFilter} />
        </div>

        {filtered.length > 0 ? (
          <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
            {filtered.map((destination) => (
              <li key={destination.id}>
                <DestinationCard
                  destination={destination}
                  sizes="(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
                />
              </li>
            ))}
          </ul>
        ) : items.length === 0 ? (
          <EmptyState
            className="mt-5 rounded-2xl py-12"
            icon={<PublicIcon name="sparkle" className="h-8 w-8" />}
            title="Rekomendasi umum belum tersedia"
            description="Pilihan umum akan tampil setelah data rekomendasi tersedia."
          />
        ) : (
          <EmptyState
            className="mt-5 rounded-2xl py-12"
            icon={<PublicIcon name="search" className="h-8 w-8" />}
            title="Tidak ada rekomendasi pada filter ini"
            description="Pilih filter lain untuk melihat pilihan umum lainnya."
            action={
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={outlinePillClasses()}
              >
                Tampilkan semua pilihan
              </button>
            }
          />
        )}

        {items.length > 0 && (
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Menampilkan {filtered.length} dari {items.length} rekomendasi umum. Rating, harga, dan
            keramaian menggunakan data contoh yang sama dengan halaman Jelajahi.
          </p>
        )}

        <div className="mt-6">
          <Link href={PUBLIC_ROUTES.explore} className={outlinePillClasses()}>
            Jelajahi semua {catalogSize} hasil
            <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </section>
    </article>
  );
}
