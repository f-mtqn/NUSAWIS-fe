"use client";

import { useState } from "react";
import { StarIcon } from "@/components/public/PublicIcon";
import { formatRating } from "@/lib/public-routes";
import type { ReviewRating } from "@/types/public";
import { cn } from "@/utils/cn";

const STARS: ReviewRating[] = [1, 2, 3, 4, 5];

/**
 * Bintang penilaian dengan isi pecahan (mis. 4,6). Lapisan kuning dipotong
 * sesuai persentase sehingga tetap tajam di semua ukuran.
 */
export function StarRatingDisplay({
  value,
  className,
  starClassName = "h-4 w-4",
}: {
  value: number;
  className?: string;
  starClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(5, value));

  return (
    <span
      role="img"
      aria-label={`${formatRating(clamped)} dari 5 bintang`}
      className={cn("relative inline-flex shrink-0", className)}
    >
      <span aria-hidden="true" className="flex gap-0.5 text-slate-300">
        {STARS.map((star) => (
          <StarIcon key={star} className={cn(starClassName, "shrink-0")} />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden text-amber-400"
        style={{ width: `${(clamped / 5) * 100}%` }}
      >
        {STARS.map((star) => (
          <StarIcon key={star} className={cn(starClassName, "shrink-0")} />
        ))}
      </span>
    </span>
  );
}

/**
 * Pemilih 1–5 bintang. Memakai radio native agar panah kiri/kanan, Home, dan
 * End bekerja tanpa JavaScript tambahan; label angka memenuhi target sentuh.
 */
export function StarRatingInput({
  value,
  onChange,
  labelledBy,
  name = "rating",
}: {
  value: ReviewRating | 0;
  onChange: (rating: ReviewRating) => void;
  labelledBy: string;
  name?: string;
}) {
  const [hover, setHover] = useState<ReviewRating | 0>(0);
  const display = hover || value;

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="flex items-center gap-1"
      onMouseLeave={() => setHover(0)}
    >
      {STARS.map((star) => (
        <label
          key={star}
          onMouseEnter={() => setHover(star)}
          className="group flex min-h-11 min-w-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors hover:bg-primary-soft/70 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/60 has-[:focus-visible]:ring-offset-2"
        >
          <input
            type="radio"
            name={name}
            value={star}
            checked={value === star}
            aria-label={`${star} bintang`}
            onChange={() => onChange(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(0)}
            className="sr-only"
          />
          <StarIcon
            className={cn(
              "h-8 w-8 transition-transform duration-150 group-hover:scale-110",
              star <= display ? "text-amber-400" : "text-slate-300"
            )}
          />
          <span
            className={cn(
              "text-[11px] font-semibold transition-colors",
              star <= display ? "text-ink" : "text-muted"
            )}
          >
            {star}
          </span>
        </label>
      ))}
    </div>
  );
}
