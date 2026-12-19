"use client";

import PublicIcon from "@/components/public/PublicIcon";
import { ITINERARY_PACES } from "@/lib/public-itinerary";
import type { ItineraryCategoryOption, ItineraryPace } from "@/types/public";
import { cn } from "@/utils/cn";

/** Kategori yang bukan "tempat dikunjungi"; tetap bisa dipilih, tapi tidak disarankan. */
const NOT_VISITS = new Set(["akomodasi", "penginapan", "transportasi", "jasa-pemandu"]);

/** Pilihan itinerary cerdas: kecepatan perjalanan + kategori yang disukai. */
export default function SmartPreferencesFields({
  idPrefix,
  pace,
  categoryIds,
  categories,
  disabled = false,
  error,
  onPaceChange,
  onCategoryIdsChange,
}: {
  idPrefix: string;
  pace: ItineraryPace;
  categoryIds: number[];
  categories: ItineraryCategoryOption[];
  disabled?: boolean;
  error?: string;
  onPaceChange: (pace: ItineraryPace) => void;
  onCategoryIdsChange: (ids: number[]) => void;
}) {
  const visitable = categories.filter((c) => !NOT_VISITS.has(c.slug) && c.destinationCount > 0);

  function toggle(id: number) {
    onCategoryIdsChange(categoryIds.includes(id) ? categoryIds.filter((c) => c !== id) : [...categoryIds, id]);
  }

  return (
    <div className="space-y-4">
      <fieldset disabled={disabled}>
        <legend className="text-sm font-medium text-ink">Kecepatan perjalanan</legend>
        <div role="radiogroup" aria-label="Kecepatan perjalanan" className="mt-2 grid gap-2 sm:grid-cols-3">
          {ITINERARY_PACES.map((option) => {
            const selected = option.value === pace;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                id={`${idPrefix}-pace-${option.value}`}
                onClick={() => onPaceChange(option.value)}
                className={cn(
                  "min-h-11 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
                  selected
                    ? "border-primary bg-primary-soft text-primary-strong"
                    : "border-line bg-white text-ink hover:border-primary/60"
                )}
              >
                <span className="block text-sm font-semibold">{option.label}</span>
                <span className="block text-xs text-muted">{option.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset disabled={disabled}>
        <legend className="text-sm font-medium text-ink">Yang kamu suka (opsional)</legend>
        <p className="mt-0.5 text-xs text-muted">
          Tanpa pilihan, sistem memakai favorit dan rating kamu sebelumnya.
        </p>
        {visitable.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {visitable.map((category) => {
              const selected = categoryIds.includes(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(category.id)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
                    selected
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-white text-ink hover:border-primary/60"
                  )}
                >
                  {selected && <PublicIcon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} />}
                  {category.name}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted">Daftar kategori belum bisa dimuat.</p>
        )}
        {error && <p className="mt-2 text-xs font-medium text-danger">{error}</p>}
      </fieldset>
    </div>
  );
}
