import type { PublicReview } from "@/types/public";
import { formatDateLong } from "@/utils/format";
import { StarRatingDisplay } from "./StarRating";

/** Kartu satu ulasan: identitas, tanggal, bintang, dan komentar. */
export default function ReviewCard({ review }: { review: PublicReview }) {
  return (
    <article className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary-strong"
          >
            {review.authorName.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{review.isMine ? `${review.authorName} (Anda)` : review.authorName}</p>
            <p className="mt-0.5 text-xs text-muted">
              <time dateTime={review.createdAt}>{formatDateLong(review.createdAt)}</time>
            </p>
          </div>
        </div>
        <StarRatingDisplay value={review.rating} starClassName="h-3.5 w-3.5" className="mt-1" />
      </div>

      {review.comment && (
        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-ink/85">{review.comment}</p>
      )}
    </article>
  );
}
