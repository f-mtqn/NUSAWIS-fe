"use client";

import { useId } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { formatItineraryDate } from "@/lib/public-itinerary";
import { formatRelativeTime, formatRupiah } from "@/lib/public-routes";
import type { ItineraryDay, ItineraryStop, ItinerarySummary } from "@/types/public";
import { cn } from "@/utils/cn";
import ItineraryStopCard from "./ItineraryStopCard";

/** Satu hari pada builder: daftar stop, peringatan keramaian, dan total hari. */
export default function ItineraryDaySection({
  day,
  index,
  activeDay,
  summary,
  participants,
  generatedAt,
  disabled = false,
  rerollingStopId = null,
  onAdd,
  onUpdateStop,
  onRemoveStop,
  onMoveStop,
  onRerollStop,
}: {
  day: ItineraryDay;
  index: number;
  activeDay: number;
  summary: ItinerarySummary;
  participants: number;
  generatedAt: string;
  disabled?: boolean;
  rerollingStopId?: string | null;
  onAdd: () => void;
  onUpdateStop: (stopIndex: number, patch: Partial<Pick<ItineraryStop, "startTime" | "endTime" | "costPerPerson">>) => void;
  onRemoveStop: (stopIndex: number) => void;
  onMoveStop: (stopIndex: number, direction: "up" | "down") => void;
  onRerollStop?: (stopIndex: number) => void;
}) {
  const sectionId = useId();
  const titleId = `${sectionId}-title`;
  const dayNumber = index + 1;
  const daySummary = summary.days.find((item) => item.date === day.date);
  const stopCount = day.stops.length;
  const perPerson = daySummary?.perPerson ?? 0;
  const total = daySummary?.total ?? 0;
  const active = index === activeDay;
  const crowded = day.stops.filter((stop) => stop.crowdLevel === "RAMAI");

  return (
    <section
      id={sectionId}
      data-itinerary-day={index}
      aria-labelledby={titleId}
      className="scroll-mt-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
            Hari {dayNumber} · {formatItineraryDate(day.date)}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {active
              ? `Hari aktif · ${stopCount > 0 ? `${stopCount} destinasi` : "Belum ada destinasi"} · Estimasi ${formatRupiah(perPerson)}/orang`
              : "Pratinjau hari berikutnya · Ikut dihitung dalam total budget."}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {day.stops.length > 0 ? (
          day.stops.map((stop, stopIndex) => (
            <ItineraryStopCard
              key={stop.id}
              stop={stop}
              index={stopIndex}
              total={day.stops.length}
              dayNumber={dayNumber}
              disabled={disabled}
              onUpdate={(patch) => onUpdateStop(stopIndex, patch)}
              onRemove={() => onRemoveStop(stopIndex)}
              onMove={(direction) => onMoveStop(stopIndex, direction)}
              rerolling={rerollingStopId === stop.id}
              onReroll={onRerollStop ? () => onRerollStop(stopIndex) : undefined}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-ink">Belum ada destinasi di hari ini</p>
            <p className="mt-1 text-sm text-muted">Tambahkan destinasi untuk mulai menyusun jadwal.</p>
          </div>
        )}
      </div>

      {crowded.length > 0 && (
        <div className="mt-4 rounded-xl border border-warning/20 bg-warning-soft px-4 py-3 text-sm text-warning">
          {crowded.map((stop) => (
            <p key={stop.id} className="flex items-start gap-2 leading-relaxed">
              <PublicIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.2} />
              <span>
                Wisata sedang RAMAI — {stop.destinationName} · RAMAI pada pembaruan contoh{" "}
                {formatRelativeTime(stop.crowdUpdatedAt ?? generatedAt, generatedAt)}. Pertimbangkan waktu
                lain. Tidak menghalangi penyimpanan.
              </span>
            </p>
          ))}
        </div>
      )}

      <div className="mt-4">
        <button
          type="button"
          onClick={onAdd}
          disabled={disabled}
          className={cn(
            outlinePillClasses(),
            "border-dashed border-primary/40 text-primary hover:bg-primary-soft disabled:pointer-events-none disabled:opacity-50"
          )}
        >
          <PublicIcon name="plus" className="h-4 w-4" strokeWidth={2.2} />
          Tambah Destinasi
        </button>
      </div>

      <p className="mt-4 text-sm font-semibold text-ink">
        Hari {dayNumber}: {formatRupiah(perPerson)}/orang · {formatRupiah(total)} untuk{" "}
        {participants} orang
      </p>
    </section>
  );
}
