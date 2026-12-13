import { formatBudgetNote } from "@/lib/public-itinerary";
import { formatRupiah } from "@/lib/public-routes";
import type { ItinerarySummary } from "@/types/public";
import { BudgetBadge, BudgetMeter } from "./shared";

/** Kolom "Status budget" pada kartu daftar itinerary. */
export default function ItineraryBudgetStatus({ summary }: { summary: ItinerarySummary }) {
  return (
    <div className="min-w-0">
      <BudgetBadge status={summary.status} />

      <p className="mt-2.5 text-sm">
        <span className="text-base font-semibold text-ink">{formatRupiah(summary.total)}</span>
        <span className="text-muted"> / {formatRupiah(summary.budget)}</span>
      </p>

      <BudgetMeter summary={summary} className="mt-2" />

      <p className="mt-2 text-xs leading-relaxed text-muted">{formatBudgetNote(summary)}</p>
    </div>
  );
}
