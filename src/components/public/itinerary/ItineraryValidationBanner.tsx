import PublicIcon from "@/components/public/PublicIcon";
import { findScheduleConflicts, formatTimeLabel } from "@/lib/public-itinerary";
import type { ItineraryDay } from "@/types/public";

export default function ItineraryValidationBanner({ days }: { days: ItineraryDay[] }) {
  const issues = days.flatMap((day, index) =>
    findScheduleConflicts(day).map((conflict) => ({ ...conflict, dayNumber: index + 1 }))
  );

  if (issues.length === 0) {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-success/20 bg-success-soft px-4 py-3 text-sm text-success"
      >
        <PublicIcon name="check" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.4} />
        <p>Tidak ada jadwal bertabrakan. Peringatan keramaian tidak menghalangi penyimpanan.</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="rounded-xl border border-warning/20 bg-warning-soft px-4 py-3 text-sm text-warning"
    >
      <p className="flex items-center gap-2 font-semibold">
        <PublicIcon name="alert" className="h-4 w-4 shrink-0" strokeWidth={2.2} />
        Ada jadwal yang perlu diperiksa
      </p>
      <ul className="mt-2 space-y-1 pl-6">
        {issues.map((issue, index) => (
          <li key={`${issue.type}-${issue.first.id}-${issue.second?.id ?? index}`} className="list-disc">
            {issue.type === "overlap" && issue.second ? (
              <>
                {issue.first.destinationName} ({formatTimeLabel(issue.first.startTime)}–
                {formatTimeLabel(issue.first.endTime)}) dan {issue.second.destinationName} (
                {formatTimeLabel(issue.second.startTime)}–{formatTimeLabel(issue.second.endTime)}) bertabrakan.
              </>
            ) : (
              <>
                {issue.first.destinationName} di Hari {issue.dayNumber}: jam selesai harus setelah jam mulai.
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 pl-6 text-xs">Perbaiki jadwal di atas dulu. Itinerary belum bisa disimpan selama jadwalnya bermasalah.</p>
    </div>
  );
}
