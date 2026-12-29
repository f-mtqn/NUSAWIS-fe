"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import type { DestinationRatingInput, PublicReview, ReviewRating } from "@/types/public";
import { StarRatingInput } from "./StarRating";

const MAX_COMMENT = 1000;

export default function RatingDialog({
  onClose,
  destinationName,
  existing,
  onSubmit,
}: {
  onClose: () => void;
  destinationName: string;
  existing: PublicReview | null;
  onSubmit: (input: DestinationRatingInput) => Promise<void>;
}) {
  const [rating, setRating] = useState<ReviewRating | 0>(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === 0) {
      setError("Pilih jumlah bintang terlebih dahulu.");
      return;
    }
    setPending(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      dismissible={!pending}
      labelledBy="rating-dialog-title"
      describedBy="rating-rule"
      className="sm:max-w-xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 id="rating-dialog-title" className="text-2xl font-semibold tracking-tight text-ink">
            Beri rating
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Tutup modal rating"
            className="disabled:opacity-50 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-ink transition-colors hover:border-primary hover:text-primary"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="mt-4 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6 sm:pb-6">
          <p className="text-base font-semibold text-ink">{destinationName}</p>
          <p id="rating-rule" className="mt-1 text-sm text-muted">
            Satu rating per destinasi
          </p>

          <div className="mt-6">
            <p id="rating-label" className="text-sm font-semibold text-ink">
              Rating Anda <span className="font-normal text-muted">· 1–5 bintang</span>
            </p>
            <StarRatingInput
              value={rating}
              labelledBy="rating-label"
              onChange={(value) => {
                setRating(value);
                setError("");
              }}
            />
            <p className="mt-2 text-sm text-muted">
              {rating > 0 ? `Terpilih: ${rating} dari 5 bintang` : "Belum ada bintang dipilih"}
            </p>
          </div>

          <div className="mt-6">
            <label htmlFor="rating-comment" className="text-sm font-semibold text-ink">
              Komentar <span className="font-normal text-muted">(opsional)</span>
            </label>
            <textarea
              id="rating-comment"
              name="komentar"
              rows={4}
              maxLength={MAX_COMMENT}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Ceritakan pengalaman Anda di tempat ini…"
              className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            />
            <p className="mt-1 text-right text-xs text-muted">
              {comment.length}/{MAX_COMMENT}
            </p>
          </div>

          {error && (
            <p role="alert" className="mt-1 rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          {existing && (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Anda sudah memberi rating. Simpan perubahan untuk menggantikan rating sebelumnya.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button type="submit" loading={pending} className="h-11 rounded-xl px-5">
              {pending ? "Menyimpan…" : "Simpan rating"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={pending}
              className="h-11 rounded-xl px-5 text-muted"
            >
              Batal
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
