"use client";

import Link from "next/link";
import { useState } from "react";
import NoticeToast from "@/components/public/NoticeToast";
import PublicIcon, { StarIcon } from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { Button, buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { DEMO_SESSION_PARAM } from "@/lib/public-destination";
import { formatRating } from "@/lib/public-routes";
import type { DestinationRatingInput } from "@/types/public";
import { formatNumber } from "@/utils/format";
import AllReviewsDialog from "./AllReviewsDialog";
import RatingDialog from "./RatingDialog";
import ReviewCard from "./ReviewCard";
import { useDestinationReviews } from "./ReviewsProvider";
import { StarRatingDisplay } from "./StarRating";

const INITIAL_REVIEWS = 5;

/** Ringkasan rating + kartu ulasan + dialog semua ulasan + modal beri rating. */
export default function ReviewsSection({
  destinationName,
  destinationSlug,
}: {
  destinationName: string;
  destinationSlug: string;
}) {
  const { reviews, summary, viewer, canRate, myReview, submitRating } = useDestinationReviews();
  const [ratingOpen, setRatingOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loginHref = `/login?redirect=${encodeURIComponent(`/destinasi/${destinationSlug}`)}`;
  const previewHref = `/destinasi/${encodeURIComponent(destinationSlug)}?${DEMO_SESSION_PARAM}=1`;

  async function handleSubmit(input: DestinationRatingInput) {
    const isUpdate = Boolean(myReview);
    try {
      await submitRating(input);
      setRatingOpen(false);
      setToast(isUpdate ? "Rating Anda diperbarui." : "Terima kasih! Rating Anda tersimpan.");
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Gagal menyimpan rating.");
    }
  }

  return (
    <section aria-labelledby="rating-dan-ulasan" className="mt-12 border-t border-slate-200/70 pt-10">
      <h2 id="rating-dan-ulasan" className="text-2xl font-semibold tracking-tight text-ink">
        Rating dan ulasan
      </h2>

      <div className="mt-5 flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        {summary.count > 0 ? (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="text-4xl font-semibold tracking-tight text-ink">
              {formatRating(summary.average)}
              <span className="ml-1 text-lg font-normal text-muted"> / 5</span>
            </p>
            <div>
              <StarRatingDisplay value={summary.average} starClassName="h-5 w-5" />
              <p className="mt-1 text-sm text-muted">{formatNumber(summary.count)} ulasan</p>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-lg font-semibold text-ink">Belum ada ulasan</p>
            <p className="mt-1 text-sm text-muted">Jadilah yang pertama membagikan pengalaman Anda.</p>
          </div>
        )}

        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {canRate ? (
            <Button
              type="button"
              onClick={() => setRatingOpen(true)}
              className="h-11 w-full rounded-xl px-5 sm:w-auto"
            >
              {myReview ? "Ubah rating" : "Beri rating"}
            </Button>
          ) : !viewer ? (
            <Link
              href={loginHref}
              className={buttonClasses({ className: "h-11 w-full rounded-xl px-5 sm:w-auto" })}
            >
              Masuk untuk memberi rating
            </Link>
          ) : null}
        </div>
      </div>

      <p className="mt-2 text-xs text-muted">
        {viewer ? (
          <>
            Mode pratinjau sebagai {viewer.name}.{" "}
            <Link
              href={`/destinasi/${encodeURIComponent(destinationSlug)}`}
              className="font-medium text-primary hover:underline"
            >
              Keluar dari pratinjau
            </Link>
          </>
        ) : (
          <>
            Ingin mencoba modal rating?{" "}
            <Link href={previewHref} className="font-medium text-primary hover:underline">
              Pratinjau mode masuk
            </Link>
          </>
        )}
      </p>

      {reviews.length > 0 ? (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {reviews.slice(0, INITIAL_REVIEWS).map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          className="mt-6 rounded-2xl py-10"
          icon={<StarIcon className="h-8 w-8" />}
          title="Belum ada ulasan"
          description="Bagikan pengalaman Anda agar wisatawan lain tahu apa yang bisa diharapkan."
        />
      )}

      {reviews.length > INITIAL_REVIEWS && (
        <div className="mt-5">
          <button type="button" onClick={() => setAllOpen(true)} className={outlinePillClasses()}>
            Lihat semua {formatNumber(reviews.length)} ulasan
            <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      )}

      <AllReviewsDialog
        open={allOpen}
        onClose={() => setAllOpen(false)}
        destinationName={destinationName}
        summary={summary}
        reviews={reviews}
      />

      {ratingOpen && (
        <RatingDialog
          onClose={() => setRatingOpen(false)}
          destinationName={destinationName}
          existing={myReview}
          onSubmit={handleSubmit}
        />
      )}

      <NoticeToast message={toast} onDismiss={() => setToast(null)} />
    </section>
  );
}
