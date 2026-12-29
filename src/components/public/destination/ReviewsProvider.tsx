"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { rateDestination } from "@/services/public";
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
  canRate: boolean;
  /** Ulasan milik pengunjung saat ini (dari backend atau hasil submit di sesi ini). */
  myReview: PublicReview | null;
  submitRating: (input: DestinationRatingInput) => Promise<void>;
};

const DestinationReviewsContext = createContext<DestinationReviewsValue | null>(null);

/**
 * Sumber state ulasan untuk satu halaman detail. Header, banner ringkasan, dan
 * daftar ulasan membaca state yang sama agar rating langsung konsisten.
 */
export function DestinationReviewsProvider({
  destinationId,
  initialReviews,
  initialSummary,
  viewer: propViewer,
  children,
}: {
  destinationId: string;
  initialReviews: PublicReview[];
  initialSummary: ReviewSummary;
  viewer: PublicViewer | null;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [summary, setSummary] = useState<ReviewSummary>(initialSummary);
  const [myReviewId, setMyReviewId] = useState<string | null>(
    () => initialReviews.find((review) => review.isMine)?.id ?? null
  );

  const viewer: PublicViewer | null = useMemo(() => {
    if (user) return { id: user.id, name: user.name };
    return propViewer;
  }, [user, propViewer]);

  // Sesuai SDD 9.1 (bagian 4 Fe-Be.pdf): hanya role USER yang boleh memberi rating.
  const canRate = user ? user.role === "USER" : Boolean(propViewer);

  const submitRating = useCallback(
    async (input: DestinationRatingInput) => {
      const res = await rateDestination(destinationId, input);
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
              createdAt: res.rating.created_at ?? new Date().toISOString(),
            },
            ...reviews,
          ];

      setReviews(next);
      setSummary({
        average: res.destination.avg_rating,
        count: res.destination.rating_count,
      });
      setMyReviewId(id);
    },
    [destinationId, myReviewId, reviews, viewer]
  );

  const myReview = useMemo(
    () => reviews.find((review) => review.id === myReviewId) ?? null,
    [reviews, myReviewId]
  );

  const value = useMemo(
    () => ({ reviews, summary, viewer, canRate, myReview, submitRating }),
    [reviews, summary, viewer, canRate, myReview, submitRating]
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
