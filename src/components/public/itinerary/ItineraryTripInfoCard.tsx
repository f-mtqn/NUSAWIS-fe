"use client";

import { useId } from "react";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { ITINERARY_MAX_PARTICIPANTS, ITINERARY_MAX_TITLE_LENGTH } from "@/lib/public-itinerary";
import type { Itinerary } from "@/types/public";
import { MoneyInput } from "./shared";

/** Kartu "Informasi perjalanan" yang dapat diedit dan langsung dihitung ulang. */
export default function ItineraryTripInfoCard({
  draft,
  errors,
  disabled = false,
  onChange,
  onStartDateChange,
  onEndDateChange,
}: {
  draft: Itinerary;
  errors: Record<string, string>;
  disabled?: boolean;
  onChange: (patch: Partial<Pick<Itinerary, "title" | "participants" | "budget">>) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}) {
  const fieldId = useId();

  return (
    <section
      aria-labelledby="informasi-perjalanan"
      className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <h2 id="informasi-perjalanan" className="text-xl font-semibold tracking-tight text-ink">
        Informasi perjalanan
      </h2>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            id={`${fieldId}-title`}
            label="Judul"
            required
            error={errors.title}
            labelAside={
              <span className="text-xs text-muted">
                {draft.title.length}/{ITINERARY_MAX_TITLE_LENGTH}
              </span>
            }
          >
            {(field) => (
              <input
                {...field}
                type="text"
                value={draft.title}
                onChange={(event) => onChange({ title: event.target.value })}
                maxLength={ITINERARY_MAX_TITLE_LENGTH}
                disabled={disabled}
                placeholder="mis. Akhir pekan Aruna–Seroja"
                className={inputClasses({ invalid: Boolean(errors.title), className: "h-12 text-[15px]" })}
              />
            )}
          </FormField>
        </div>

        <FormField id={`${fieldId}-start`} label="Tanggal mulai" required error={errors.startDate}>
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.startDate}
              onChange={(event) => onStartDateChange(event.target.value)}
              disabled={disabled}
              className={inputClasses({ invalid: Boolean(errors.startDate), className: "h-12" })}
            />
          )}
        </FormField>

        <FormField id={`${fieldId}-end`} label="Tanggal selesai" required error={errors.endDate}>
          {(field) => (
            <input
              {...field}
              type="date"
              value={draft.endDate}
              min={draft.startDate}
              onChange={(event) => onEndDateChange(event.target.value)}
              disabled={disabled}
              className={inputClasses({ invalid: Boolean(errors.endDate), className: "h-12" })}
            />
          )}
        </FormField>

        <FormField id={`${fieldId}-participants`} label="Jumlah orang" required error={errors.participants}>
          {(field) => (
            <input
              {...field}
              type="number"
              min={1}
              max={ITINERARY_MAX_PARTICIPANTS}
              value={draft.participants}
              onChange={(event) => onChange({ participants: Number(event.target.value) || 0 })}
              disabled={disabled}
              className={inputClasses({ invalid: Boolean(errors.participants), className: "h-12" })}
            />
          )}
        </FormField>

        <FormField id={`${fieldId}-budget`} label="Batas budget" required error={errors.budget}>
          {({ id, ...field }) => (
            <MoneyInput
              id={id}
              {...field}
              value={draft.budget}
              onValueChange={(budget) => onChange({ budget })}
              invalid={Boolean(errors.budget)}
              disabled={disabled}
            />
          )}
        </FormField>
      </div>
    </section>
  );
}
