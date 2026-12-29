"use client";

import { useId } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { backendItemId, formatOpeningHours, parseTimeToMinutes } from "@/lib/public-itinerary";
import type { ItineraryStop } from "@/types/public";
import { MoneyInput } from "./shared";

/** Kartu satu pemberhentian: jam kunjungan, estimasi biaya, urutan, dan hapus. */
export default function ItineraryStopCard({
  stop,
  index,
  total,
  dayNumber,
  disabled = false,
  rerolling = false,
  onUpdate,
  onRemove,
  onMove,
  onReroll,
}: {
  stop: ItineraryStop;
  index: number;
  total: number;
  dayNumber: number;
  disabled?: boolean;
  /** Sedang mencari pengganti destinasi ini. */
  rerolling?: boolean;
  onUpdate: (patch: Partial<Pick<ItineraryStop, "startTime" | "endTime" | "costPerPerson">>) => void;
  onRemove: () => void;
  onMove: (direction: "up" | "down") => void;
  /** Ganti destinasi dengan alternatif dari sistem (itinerary cerdas). */
  onReroll?: () => void;
}) {
  const fieldId = useId();
  const start = parseTimeToMinutes(stop.startTime);
  const end = parseTimeToMinutes(stop.endTime);
  const invalidTime = start !== null && end !== null && end <= start;

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5">
      <div className="flex items-start gap-2.5">
        <PublicIcon
          name="grip"
          className="mt-0.5 h-5 w-5 shrink-0 text-slate-300"
          strokeWidth={3}
        />
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold leading-snug text-ink">{stop.destinationName}</p>
          <p className="mt-0.5 text-xs text-muted">
            {formatOpeningHours(stop.openingHours, backendItemId(stop) !== null)} · {stop.category.name} · Kec.{" "}
            {stop.district.name}
          </p>
          {stop.source === "AUTO" ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-strong">
              <PublicIcon name="sparkle" className="h-3.5 w-3.5 shrink-0" />
              <span>Dipilih sistem: {stop.reason ?? "Direkomendasikan untukmu"}</span>
            </p>
          ) : (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-muted">
              <PublicIcon name="pencil" className="h-3.5 w-3.5 shrink-0" />
              Ditambahkan sendiri
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <FormField id={`${fieldId}-start`} label="Jam mulai">
          {(field) => (
            <input
              {...field}
              type="time"
              step={900}
              value={stop.startTime}
              onChange={(event) => onUpdate({ startTime: event.target.value })}
              disabled={disabled}
              className={inputClasses({ invalid: invalidTime, className: "h-11" })}
            />
          )}
        </FormField>

        <FormField id={`${fieldId}-end`} label="Jam selesai">
          {(field) => (
            <input
              {...field}
              type="time"
              step={900}
              value={stop.endTime}
              onChange={(event) => onUpdate({ endTime: event.target.value })}
              disabled={disabled}
              className={inputClasses({ invalid: invalidTime, className: "h-11" })}
            />
          )}
        </FormField>

        <div className="sm:col-span-2">
          <FormField id={`${fieldId}-cost`} label="Estimasi biaya per orang">
            {({ id, ...field }) => (
              <MoneyInput
                id={id}
                {...field}
                value={stop.costPerPerson}
                onValueChange={(costPerPerson) => onUpdate({ costPerPerson })}
                disabled={disabled}
              />
            )}
          </FormField>
        </div>
      </div>

      {invalidTime && (
        <p className="mt-2 text-xs font-medium text-warning">
          Jam selesai harus setelah jam mulai. Jadwal tetap dapat disimpan.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onMove("up")}
          disabled={disabled || index === 0}
          aria-label={`Naikkan ${stop.destinationName}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:pointer-events-none disabled:opacity-40 lg:min-h-9"
        >
          <PublicIcon name="arrowUp" className="h-4 w-4" />
          Naikkan
        </button>
        <button
          type="button"
          onClick={() => onMove("down")}
          disabled={disabled || index === total - 1}
          aria-label={`Turunkan ${stop.destinationName}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:pointer-events-none disabled:opacity-40 lg:min-h-9"
        >
          <PublicIcon name="arrowDown" className="h-4 w-4" />
          Turunkan
        </button>
        <span className="sr-only">Pemberhentian {index + 1} dari {total} di Hari {dayNumber}</span>
        {onReroll && (
          <button
            type="button"
            onClick={onReroll}
            disabled={disabled || rerolling}
            aria-label={`Ganti ${stop.destinationName} dengan destinasi lain`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary-soft disabled:pointer-events-none disabled:opacity-40 lg:min-h-9"
          >
            <PublicIcon name="refresh" className={rerolling ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {rerolling ? "Mencari…" : "Ganti"}
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`Hapus ${stop.destinationName} dari Hari ${dayNumber}`}
          className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:pointer-events-none disabled:opacity-40 lg:min-h-9"
        >
          <PublicIcon name="trash" className="h-4 w-4" />
          Hapus
        </button>
      </div>
    </article>
  );
}
