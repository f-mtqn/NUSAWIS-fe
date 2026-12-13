"use client";

import type { ItineraryDay } from "@/types/public";
import { cn } from "@/utils/cn";

/** Pil hari; menggeser fokus ke bagian hari tanpa menyembunyikan hari lain. */
export default function ItineraryDayTabs({
  days,
  activeDay,
  onSelect,
}: {
  days: ItineraryDay[];
  activeDay: number;
  onSelect: (index: number) => void;
}) {
  if (days.length === 0) return null;

  return (
    <div role="group" aria-label="Pilih hari" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {days.map((day, index) => {
        const active = index === activeDay;
        return (
          <button
            key={day.date}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(index)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2",
              active
                ? "bg-primary text-white shadow-sm"
                : "border border-slate-300 bg-white text-ink hover:border-primary hover:text-primary"
            )}
          >
            Hari {index + 1}
          </button>
        );
      })}
    </div>
  );
}
