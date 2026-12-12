"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { summarizeReviewList } from "@/lib/public-destination";
import type {
  DestinationRatingInput,
  PublicReview,
  PublicViewer,
  ReviewSummary,
} from "@/types/public";

type DestinationReviewsValue = {
  reviews: PublicReview[];
  summary: ReviewSummary;
  viewer: PublicViewer | null;
  /** Ulasan milik pengunjung saat ini (hasil submit di sesi ini). */
  myReview: PublicReview | null;
  submitRating: (input: DestinationRatingInput) => void;
};

const DestinationReviewsContext = createContext<DestinationReviewsValue | null>(null);

/**
 * Sumber state ulasan untuk satu halaman detail. Header, banner ringkasan, dan
 * daftar ulasan membaca state yang sama agar rating optimistis tetap konsisten.
 */
export function DestinationReviewsProvider({
  destinationId,
  initialReviews,
  initialSummary,
  viewer,
  children,
}: {
  destinationId: string;
  initialReviews: PublicReview[];
  initialSummary: ReviewSummary;
  viewer: PublicViewer | null;
  children: ReactNode;
}) {
  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [summary, setSummary] = useState<ReviewSummary>(initialSummary);
  const [myReviewId, setMyReviewId] = useState<string | null>(null);

  const submitRating = useCallback(
    (input: DestinationRatingInput) => {
      const id = myReviewId ?? `rev-lokal-${Date.now()}`;
      const next = myReviewId
        ? reviews.map((review) =>
            review.id === myReviewId
              ? { ...review, rating: input.rating, comment: input.comment }
              : review
          )
        : [
            {
              id,
              destinationId,
              authorName: viewer?.name ?? "Anda",
              rating: input.rating,
              comment: input.comment,
              createdAt: new Date().toISOString(),
            },
            ...reviews,
          ];

      setReviews(next);
      setSummary(summarizeReviewList(next));
      setMyReviewId(id);
    },
    [destinationId, myReviewId, reviews, viewer]
  );

  const myReview = useMemo(
    () => reviews.find((review) => review.id === myReviewId) ?? null,
    [reviews, myReviewId]
  );

  const value = useMemo(
    () => ({ reviews, summary, viewer, myReview, submitRating }),
    [reviews, summary, viewer, myReview, submitRating]
  );

  return (
    <DestinationReviewsContext.Provider value={value}>
      {children}
    </DestinationReviewsContext.Provider>
  );
}

export function useDestinationReviews() {
  const context = useContext(DestinationReviewsContext);
  if (!context) {
    throw new Error("useDestinationReviews harus dipakai di dalam DestinationReviewsProvider.");
  }
  return context;
}
