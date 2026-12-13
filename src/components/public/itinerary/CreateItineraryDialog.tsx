"use client";

import { useState, type FormEvent } from "react";
import { createItineraryAction } from "@/app/(public)/itinerary/actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { parseItineraryCreateInput, ITINERARY_MAX_TITLE_LENGTH } from "@/lib/public-itinerary";
import type { ItineraryListItem } from "@/types/public";
import ItineraryDialogShell from "./ItineraryDialogShell";
import { MoneyInput } from "./shared";

const today = () => new Date().toISOString().slice(0, 10);

/** Modal buat itinerary baru. Default: 2 orang, Rp500.000, langsung buka builder. */
export default function CreateItineraryDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (itinerary: ItineraryListItem, openBuilder: boolean, message: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [participants, setParticipants] = useState(2);
  const [budget, setBudget] = useState(500_000);
  const [openBuilder, setOpenBuilder] = useState(true);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");
    setFieldErrors({});

    const parsed = parseItineraryCreateInput({ title, startDate, endDate, participants, budget });
    if (!parsed.ok) {
      setFailure(parsed.message);
      setFieldErrors(parsed.fieldErrors ?? {});
      return;
    }

    setPending(true);
    const result = await createItineraryAction(parsed.value);
    setPending(false);
    if (result.ok && result.itinerary) {
      onCreated(result.itinerary, openBuilder, result.message);
      return;
    }
    setFailure(result.message);
    if (!result.ok) setFieldErrors(result.fieldErrors ?? {});
  }

  return (
    <ItineraryDialogShell
      onClose={onClose}
      pending={pending}
      title="Buat itinerary"
      description="Mulai rencana perjalanan baru. Destinasi dapat ditambahkan setelah itinerary dibuat."
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Batal
          </Button>
          <Button type="submit" form="create-itinerary-form" disabled={pending}>
            {pending ? "Membuat…" : "Buat itinerary"}
          </Button>
        </>
      }
    >
      <form id="create-itinerary-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormField
          id="create-itinerary-title"
          label="Judul"
          required
          error={fieldErrors.title}
          labelAside={
            <span className="text-xs text-muted">
              {title.length}/{ITINERARY_MAX_TITLE_LENGTH}
            </span>
          }
        >
          {(field) => (
            <input
              {...field}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={ITINERARY_MAX_TITLE_LENGTH}
              placeholder="mis. Akhir pekan Aruna–Seroja"
              autoFocus
              className={inputClasses({ invalid: Boolean(fieldErrors.title), className: "h-11" })}
            />
          )}
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="create-itinerary-start" label="Tanggal mulai" required error={fieldErrors.startDate}>
            {(field) => (
              <input
                {...field}
                type="date"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  if (endDate < event.target.value) setEndDate(event.target.value);
                }}
                className={inputClasses({ invalid: Boolean(fieldErrors.startDate), className: "h-11" })}
              />
            )}
          </FormField>

          <FormField id="create-itinerary-end" label="Tanggal selesai" required error={fieldErrors.endDate}>
            {(field) => (
              <input
                {...field}
                type="date"
                value={endDate}
                min={startDate}
                onChange={(event) => setEndDate(event.target.value)}
                className={inputClasses({ invalid: Boolean(fieldErrors.endDate), className: "h-11" })}
              />
            )}
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="create-itinerary-participants" label="Jumlah orang" required error={fieldErrors.participants}>
            {(field) => (
              <input
                {...field}
                type="number"
                min={1}
                max={50}
                value={participants}
                onChange={(event) => setParticipants(Number(event.target.value) || 0)}
                className={inputClasses({ invalid: Boolean(fieldErrors.participants), className: "h-11" })}
              />
            )}
          </FormField>

          <FormField id="create-itinerary-budget" label="Batas budget" required error={fieldErrors.budget}>
            {({ id, ...field }) => (
              <MoneyInput
                id={id}
                {...field}
                value={budget}
                onValueChange={setBudget}
                invalid={Boolean(fieldErrors.budget)}
              />
            )}
          </FormField>
        </div>

        <div className="pt-1">
          <Checkbox
            label="Buka builder setelah dibuat"
            checked={openBuilder}
            onChange={(event) => setOpenBuilder(event.target.checked)}
          />
        </div>

        {failure && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {failure}
          </p>
        )}
      </form>
    </ItineraryDialogShell>
  );
}
