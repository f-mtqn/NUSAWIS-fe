"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createItineraryAction, generateItineraryAction } from "@/app/(public)/itinerary/actions";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField, inputClasses } from "@/components/ui/FormField";
import {
  parseItineraryCreateInput,
  parseItineraryGenerateInput,
  ITINERARY_MAX_PARTICIPANTS,
  ITINERARY_MAX_TITLE_LENGTH,
} from "@/lib/public-itinerary";
import type { ItineraryCategoryOption, ItineraryListItem, ItineraryPace } from "@/types/public";
import { cn } from "@/utils/cn";
import ItineraryDialogShell from "./ItineraryDialogShell";
import ItineraryProgress from "./ItineraryProgress";
import { MoneyInput } from "./shared";
import SmartPreferencesFields from "./SmartPreferencesFields";

const today = () => new Date().toISOString().slice(0, 10);

type Mode = "auto" | "manual";

export default function CreateItineraryDialog({
  categories,
  onClose,
  onCreated,
}: {
  categories: ItineraryCategoryOption[];
  onClose: () => void;
  onCreated: (itinerary: ItineraryListItem, openBuilder: boolean, message: string, notes?: string[]) => void;
}) {
  const [mode, setMode] = useState<Mode>("auto");
  const [pace, setPace] = useState<ItineraryPace>("SEDANG");
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [participants, setParticipants] = useState(2);
  const [budget, setBudget] = useState(500_000);
  const [openBuilder, setOpenBuilder] = useState(true);
  const [progress, setProgress] = useState<"creating" | "opening" | null>(null);
  const [failure, setFailure] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (Object.keys(fieldErrors).length === 0) return;
    const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }, [fieldErrors]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");
    setFieldErrors({});

    const raw = { title, startDate, endDate, participants, budget, pace, categoryIds };
    const parsed = mode === "auto" ? parseItineraryGenerateInput(raw) : parseItineraryCreateInput(raw);
    if (!parsed.ok) {
      setFailure(parsed.message);
      setFieldErrors(parsed.fieldErrors ?? {});
      return;
    }

    setProgress("creating");
    const result = await (mode === "auto"
      ? generateItineraryAction(parsed.value)
      : createItineraryAction(parsed.value)
    ).catch(() => null);
    if (!result) {
      setProgress(null);
      setFailure("Itinerary belum terbuat karena server tidak merespons. Coba lagi.");
      return;
    }
    if (result.ok && result.itinerary) {
      const opensBuilder = mode === "auto" || openBuilder;
      if (opensBuilder) setProgress("opening");
      onCreated(result.itinerary, opensBuilder, result.message, result.notes);
      return;
    }
    setProgress(null);
    setFailure(result.message);
    if (!result.ok) setFieldErrors(result.fieldErrors ?? {});
  }

  if (progress === "opening") {
    return (
      <ItineraryProgress
        title="Buat itinerary"
        message="Itinerary jadi! Membuka jadwalnya…"
        description="Sebentar lagi Anda bisa meninjau dan mengubah jadwalnya."
      />
    );
  }
  if (progress === "creating") {
    return (
      <ItineraryProgress
        title="Buat itinerary"
        message={mode === "auto" ? "Menyusun jadwal perjalanan Anda…" : "Membuat itinerary…"}
        description={
          mode === "auto"
            ? "Sistem sedang memilih tempat yang cocok dengan budget dan minat Anda. Jangan tutup halaman ini."
            : "Jangan tutup halaman ini."
        }
      />
    );
  }

  return (
    <ItineraryDialogShell
      onClose={onClose}
      size={mode === "auto" ? "lg" : "md"}
      title="Buat itinerary"
      description={
        mode === "auto"
          ? "Isi budget dan tanggal, sistem menyusun jadwal dari rekomendasi yang cocok untukmu."
          : "Mulai rencana kosong. Destinasi ditambahkan sendiri setelah itinerary dibuat."
      }
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="create-itinerary-form">
            {mode === "auto" && <PublicIcon name="sparkle" className="h-4 w-4" />}
            {mode === "auto" ? "Susunkan itinerary" : "Buat itinerary"}
          </Button>
        </>
      }
    >
      <form ref={formRef} id="create-itinerary-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <div role="tablist" aria-label="Cara membuat itinerary" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(
            [
              { value: "auto", label: "Otomatis", icon: "sparkle" },
              { value: "manual", label: "Kosong", icon: "pencil" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={mode === tab.value}
              onClick={() => {
                setMode(tab.value);
                setFieldErrors({});
                setFailure("");
              }}
              className={cn(
                "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors",
                mode === tab.value ? "bg-white text-primary-strong shadow-sm" : "text-muted hover:text-ink"
              )}
            >
              <PublicIcon name={tab.icon} className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <FormField
          id="create-itinerary-title"
          label={mode === "auto" ? "Judul (opsional)" : "Judul"}
          required={mode === "manual"}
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
              placeholder={mode === "auto" ? "Kosongkan untuk judul otomatis" : "mis. Akhir pekan Aruna–Seroja"}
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
                max={ITINERARY_MAX_PARTICIPANTS}
                value={participants}
                onChange={(event) => setParticipants(Number(event.target.value) || 0)}
                className={inputClasses({ invalid: Boolean(fieldErrors.participants), className: "h-11" })}
              />
            )}
          </FormField>

          <FormField
          id="create-itinerary-budget"
          label={mode === "auto" ? "Budget total" : "Batas budget"}
          required
          error={fieldErrors.budget}
        >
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

        {mode === "auto" ? (
          <SmartPreferencesFields
            idPrefix="create-itinerary"
            pace={pace}
            categoryIds={categoryIds}
            categories={categories}
            error={fieldErrors.categoryIds ?? fieldErrors.pace}
            onPaceChange={setPace}
            onCategoryIdsChange={setCategoryIds}
          />
        ) : (
          <div className="pt-1">
            <Checkbox
              label="Langsung isi jadwalnya setelah dibuat"
              checked={openBuilder}
              onChange={(event) => setOpenBuilder(event.target.checked)}
            />
          </div>
        )}

        {failure && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {failure}
          </p>
        )}
      </form>
    </ItineraryDialogShell>
  );
}
