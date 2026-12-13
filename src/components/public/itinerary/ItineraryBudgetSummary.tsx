import {
  formatBudgetNote,
  formatDayCostFormula,
  formatItineraryDayMonth,
  formatMultiplierFormula,
  formatPerPersonTotalFormula,
} from "@/lib/public-itinerary";
import { formatRupiah } from "@/lib/public-routes";
import type { ItineraryDay, ItinerarySummary } from "@/types/public";
import { BudgetBadge, BudgetMeter } from "./shared";

/** Sidebar ringkasan budget yang menempel di desktop. */
export default function ItineraryBudgetSummary({
  summary,
  days,
  participants,
}: {
  summary: ItinerarySummary;
  days: ItineraryDay[];
  participants: number;
}) {
  const dayLabel =
    summary.dayCount === 1 ? "hari" : summary.dayCount === 2 ? "kedua hari" : `${summary.dayCount} hari`;
  const perPersonFormula =
    summary.dayCount === 1 ? formatRupiah(summary.perPersonTotal) : formatPerPersonTotalFormula(summary);

  return (
    <aside aria-labelledby="ringkasan-budget" className="lg:sticky lg:top-24">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-start justify-between gap-3">
          <h2 id="ringkasan-budget" className="text-lg font-semibold tracking-tight text-ink">
            Ringkasan budget · {summary.dayCount} hari
          </h2>
          <BudgetBadge status={summary.status} className="shrink-0" />
        </div>

        <div className="mt-4 space-y-4">
          {days.map((day, index) => {
            const daySummary = summary.days[index];
            return (
              <div key={day.date} className={index > 0 ? "border-t border-slate-100 pt-3" : ""}>
                <p className="text-xs font-semibold text-ink">
                  Hari {index + 1} · {formatItineraryDayMonth(day.date)}
                </p>
                {daySummary && daySummary.stopCount > 0 ? (
                  <>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{formatDayCostFormula(day, summary)}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {formatMultiplierFormula(participants, daySummary.perPerson, daySummary.total)}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-muted">Belum ada destinasi</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl bg-slate-50/80 p-3.5 text-xs leading-relaxed text-muted">
          <p className="font-semibold text-ink">Jumlah biaya per orang:</p>
          <p className="mt-0.5 font-semibold text-ink">{perPersonFormula}</p>
          <p className="mt-2">Total = jumlah biaya × jumlah orang</p>
          <p className="mt-0.5 font-semibold text-ink">
            {formatMultiplierFormula(participants, summary.perPersonTotal, summary.total)}
          </p>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="text-2xl font-semibold tracking-tight text-ink">Total {formatRupiah(summary.total)}</p>
          <p className="mt-0.5 text-xs text-muted">Batas budget {formatRupiah(summary.budget)}</p>

          <BudgetMeter summary={summary} className="mt-3" />
          <p className="mt-2 text-xs text-muted">{formatBudgetNote(summary)}</p>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Biaya seluruh destinasi adalah estimasi per orang. Total mencakup {summary.stopCount} item di{" "}
          {dayLabel} untuk {participants} orang; bukan harga pemesanan.
        </p>
      </section>
    </aside>
  );
}
