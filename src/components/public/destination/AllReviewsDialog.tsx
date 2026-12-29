"use client";

import PublicIcon from "@/components/public/PublicIcon";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/States";
import { formatRating } from "@/lib/public-routes";
import type { PublicReview, ReviewSummary } from "@/types/public";
import { formatNumber } from "@/utils/format";
import ReviewCard from "./ReviewCard";
import { StarRatingDisplay } from "./StarRating";

/** Dialog semua ulasan (scroll) agar halaman detail tidak memanjang. */
export default function AllReviewsDialog({
  open,
  onClose,
  destinationName,
  summary,
  reviews,
}: {
  open: boolean;
  onClose: () => void;
  destinationName: string;
  summary: ReviewSummary;
  reviews: PublicReview[];
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      labelledBy="all-reviews-title"
      className="sm:max-w-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4">
          <div className="min-w-0">
            <h2 id="all-reviews-title" className="text-xl font-semibold tracking-tight text-ink">
              Ulasan {destinationName}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted">
              <StarRatingDisplay value={summary.average} starClassName="h-3.5 w-3.5" />
              <span>
                {formatRating(summary.average)} · {formatNumber(summary.count)} ulasan
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup semua ulasan"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-ink transition-colors hover:bg-slate-100"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {reviews.length > 0 ? (
            <>
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li key={review.id}>
                    <ReviewCard review={review} />
                  </li>
                ))}
              </ul>
              {summary.count > reviews.length && (
                <p className="mt-4 text-center text-xs text-muted">
                  Menampilkan {formatNumber(reviews.length)} ulasan terbaru dari {formatNumber(summary.count)}.
                </p>
              )}
            </>
          ) : (
            <EmptyState
              className="rounded-2xl py-10"
              icon={<PublicIcon name="inbox" className="h-8 w-8" />}
              title="Belum ada ulasan"
              description="Ulasan akan tampil setelah wisatawan membagikan pengalamannya."
            />
          )}
        </div>
      </div>
    </Dialog>
  );
}
