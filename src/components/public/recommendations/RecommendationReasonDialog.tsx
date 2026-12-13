"use client";

import PublicIcon, { StarIcon } from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { formatRating } from "@/lib/public-routes";
import type { PersonalRecommendation, RecommendationReasonKind } from "@/types/public";
import { cn } from "@/utils/cn";

function ReasonIcon({ kind }: { kind: RecommendationReasonKind }) {
  if (kind === "rating") {
    return <StarIcon className="h-4 w-4" />;
  }
  const name = kind === "favorite" ? "heart" : kind === "diversity" ? "users" : "sparkle";
  return <PublicIcon name={name} className="h-4 w-4" />;
}

/** Dialog penjelasan personalisasi; peringkat bukan skor kualitas. */
export default function RecommendationReasonDialog({
  recommendation,
  favorite,
  onClose,
}: {
  recommendation: PersonalRecommendation;
  /** Status favorit saat ini (bisa berubah setelah dialog dibuka dari kartu). */
  favorite: boolean;
  onClose: () => void;
}) {
  const { destination, rank, qualityScore, reasons } = recommendation;

  return (
    <Dialog
      open
      onClose={onClose}
      labelledBy="recommendation-reason-title"
      className="sm:max-w-xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4">
          <div className="min-w-0">
            <h2 id="recommendation-reason-title" className="text-xl font-semibold tracking-tight text-ink">
              Mengapa direkomendasikan?
            </h2>
            <p className="mt-1 text-sm text-muted">
              {destination.name} · {destination.category.name} · Kec. {destination.district.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup penjelasan rekomendasi"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-ink transition-colors hover:border-primary hover:text-primary"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-primary-soft px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary-strong">
                Peringkat personal
              </p>
              <p className="mt-1 text-xl font-semibold text-ink">{rank}</p>
            </div>
            <div className="rounded-xl bg-slate-100 px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Skor kualitas</p>
              <p className="mt-1 text-xl font-semibold text-ink">{qualityScore}/100</p>
            </div>
            <div className="rounded-xl bg-slate-100 px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Rating ulasan</p>
              <p className="mt-1 text-xl font-semibold text-ink">
                {formatRating(destination.rating)}
                <span className="ml-1 text-xs font-normal text-muted">
                  ({destination.reviewCount} ulasan)
                </span>
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {reasons.map((reason) => (
              <li
                key={reason.kind}
                className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5"
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    reason.kind === "quality"
                      ? "bg-primary-soft text-primary-strong"
                      : "bg-slate-100 text-ink"
                  )}
                >
                  <ReasonIcon kind={reason.kind} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{reason.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {reason.kind === "favorite" && !favorite
                      ? "Destinasi ini saat ini tidak disimpan sebagai favorit. Peringkat tetap mengikuti profil favorit saat rekomendasi dibuat."
                      : reason.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-4 rounded-xl bg-surface px-3.5 py-3 text-xs leading-relaxed text-muted">
            Peringkat menunjukkan urutan rekomendasi personal, bukan skor kualitas atau rata-rata bintang.
            Favorit dan rating membantu menentukan urutan serta keragaman kategori.
          </p>
        </div>

        <footer className="flex justify-end border-t border-slate-200/80 px-5 py-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </footer>
      </div>
    </Dialog>
  );
}
