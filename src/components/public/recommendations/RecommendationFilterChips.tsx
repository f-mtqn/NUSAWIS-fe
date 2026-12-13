"use client";

import { GENERAL_RECOMMENDATION_FILTERS } from "@/lib/public-recommendations";
import type { GeneralRecommendationFilter } from "@/types/public";
import { cn } from "@/utils/cn";

/** Pil filter pilihan umum; tidak mengubah data, hanya tampilan. */
export default function RecommendationFilterChips({
  value,
  onChange,
}: {
  value: GeneralRecommendationFilter;
  onChange: (filter: GeneralRecommendationFilter) => void;
}) {
  return (
    <div role="group" aria-label="Filter rekomendasi umum" className="flex flex-wrap gap-2">
      {GENERAL_RECOMMENDATION_FILTERS.map((filter) => {
        const active = filter.id === value;
        return (
          <button
            key={filter.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(filter.id)}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
              active
                ? "bg-primary text-white shadow-sm"
                : "border border-slate-300 bg-white text-ink hover:border-primary hover:text-primary"
            )}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
