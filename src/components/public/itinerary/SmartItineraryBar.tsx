"use client";

import { useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import { ITINERARY_PACES } from "@/lib/public-itinerary";
import type {
  ItineraryCategoryOption,
  ItineraryPace,
  ItineraryPreferences,
  ItineraryRegenerateInput,
} from "@/types/public";
import ItineraryDialogShell from "./ItineraryDialogShell";
import SmartPreferencesFields from "./SmartPreferencesFields";

/**
 * Panel itinerary cerdas di builder: ringkasan preferensi, tombol acak ulang, dan catatan
 * penyusunan (mis. budget tidak cukup). Jadwal yang ditambahkan sendiri tidak ikut diacak.
 */
export default function SmartItineraryBar({
  preferences,
  categories,
  autoCount,
  manualCount,
  notes,
  pending,
  disabled,
  onRegenerate,
  onDismissNotes,
}: {
  preferences: ItineraryPreferences | null | undefined;
  categories: ItineraryCategoryOption[];
  autoCount: number;
  manualCount: number;
  notes: string[];
  pending: boolean;
  disabled: boolean;
  onRegenerate: (input: ItineraryRegenerateInput) => Promise<boolean>;
  onDismissNotes: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pace, setPace] = useState<ItineraryPace>(preferences?.pace ?? "SEDANG");
  const [categoryIds, setCategoryIds] = useState<number[]>(preferences?.categoryIds ?? []);

  const paceLabel = ITINERARY_PACES.find((p) => p.value === (preferences?.pace ?? "SEDANG"))?.label ?? "Sedang";
  const liked = (preferences?.categoryIds ?? [])
    .map((id) => categories.find((c) => c.id === id)?.name)
    .filter(Boolean)
    .join(", ");

  async function submit() {
    const ok = await onRegenerate({ pace, categoryIds });
    if (ok) setOpen(false);
  }

  return (
    <section
      aria-labelledby="smart-itinerary-title"
      className="mt-6 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary-soft/70 to-white p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id="smart-itinerary-title" className="flex items-center gap-2 text-base font-semibold text-ink">
            <PublicIcon name="sparkle" className="h-5 w-5 text-primary" />
            Itinerary cerdas
          </h2>
          <p className="mt-1 text-sm text-muted">
            {preferences
              ? `Disusun dari budget, rekomendasi, dan kesukaanmu · Kecepatan ${paceLabel}${liked ? ` · Suka: ${liked}` : ""}.`
              : "Belum dipakai di itinerary ini. Isi otomatis dari rekomendasi yang cocok dengan budget-mu."}
          </p>
          <p className="mt-1 text-xs text-muted">
            {autoCount} dipilih sistem · {manualCount} ditambahkan sendiri (tidak ikut diacak). Kurang cocok? Acak
            ulang semuanya, atau tekan <span className="font-medium">Ganti</span> di satu destinasi.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => onRegenerate({})}
            disabled={disabled || pending}
            className="rounded-xl"
          >
            <PublicIcon name="refresh" className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {pending ? "Menyusun…" : preferences ? "Acak ulang" : "Isi otomatis"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(true)}
            disabled={disabled || pending}
            className="rounded-xl"
          >
            <PublicIcon name="pencil" className="h-4 w-4" />
            Preferensi
          </Button>
        </div>
      </div>

      {notes.length > 0 && (
        <div role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-warning-soft px-3.5 py-2.5 text-sm text-warning">
          <PublicIcon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
          <button
            type="button"
            onClick={onDismissNotes}
            aria-label="Tutup catatan"
            className="-m-1 rounded p-1 text-warning/80 hover:text-warning"
          >
            ×
          </button>
        </div>
      )}

      {open && (
        <ItineraryDialogShell
          onClose={() => setOpen(false)}
          pending={pending}
          size="lg"
          title="Atur ulang itinerary"
          description="Jadwal dari sistem disusun ulang dengan preferensi ini. Destinasi yang kamu tambahkan sendiri tetap ada."
          footer={
            <>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
                Batal
              </Button>
              <Button type="button" onClick={submit} disabled={pending}>
                <PublicIcon name="sparkle" className="h-4 w-4" />
                {pending ? "Menyusun…" : "Susun ulang"}
              </Button>
            </>
          }
        >
          <SmartPreferencesFields
            idPrefix="regenerate-itinerary"
            pace={pace}
            categoryIds={categoryIds}
            categories={categories}
            disabled={pending}
            onPaceChange={setPace}
            onCategoryIdsChange={setCategoryIds}
          />
        </ItineraryDialogShell>
      )}
    </section>
  );
}
