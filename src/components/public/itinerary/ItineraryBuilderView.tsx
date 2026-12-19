"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  regenerateItineraryAction,
  rerollStopAction,
  saveItineraryAction,
} from "@/app/(public)/itinerary/actions";
import NoticeToast from "@/components/public/NoticeToast";
import PublicIcon from "@/components/public/PublicIcon";
import { Button } from "@/components/ui/Button";
import {
  backendItemId,
  buildItineraryDays,
  dateRangeLength,
  destinationOptionToStop,
  droppedDays,
  formatItineraryDate,
  isValidDateString,
  ITINERARY_MAX_DAYS,
  parseItineraryCreateInput,
  parseItinerarySaveInput,
  summarizeItinerary,
} from "@/lib/public-itinerary";
import type {
  Itinerary,
  ItineraryBuilderData,
  ItineraryDestinationOption,
  ItineraryListItem,
  ItineraryRegenerateInput,
  ItineraryStop,
} from "@/types/public";
import DestinationPickerDialog from "./DestinationPickerDialog";
import ItineraryBudgetSummary from "./ItineraryBudgetSummary";
import ItineraryDaySection from "./ItineraryDaySection";
import ItineraryDayTabs from "./ItineraryDayTabs";
import ItineraryDialogShell from "./ItineraryDialogShell";
import ItineraryTripInfoCard from "./ItineraryTripInfoCard";
import ItineraryValidationBanner from "./ItineraryValidationBanner";
import SmartItineraryBar from "./SmartItineraryBar";

const toDraft = (itinerary: Itinerary): Itinerary => ({
  id: itinerary.id,
  slug: itinerary.slug,
  title: itinerary.title,
  startDate: itinerary.startDate,
  endDate: itinerary.endDate,
  participants: itinerary.participants,
  budget: itinerary.budget,
  days: itinerary.days,
  updatedAt: itinerary.updatedAt,
  preferences: itinerary.preferences ?? null,
});

const signatureOf = (itinerary: Itinerary) =>
  JSON.stringify({
    title: itinerary.title.trim(),
    startDate: itinerary.startDate,
    endDate: itinerary.endDate,
    participants: itinerary.participants,
    budget: itinerary.budget,
    days: itinerary.days.map((day) => ({
      date: day.date,
      stops: day.stops.map((stop) => ({
        id: stop.id,
        startTime: stop.startTime,
        endTime: stop.endTime,
        costPerPerson: stop.costPerPerson,
      })),
    })),
  });

/** Builder itinerary: form perjalanan, jadwal multi-hari, dan ringkasan budget. */
export default function ItineraryBuilderView({ data }: { data: ItineraryBuilderData }) {
  const router = useRouter();
  const initial = toDraft(data.itinerary);
  const [draft, setDraft] = useState<Itinerary>(initial);
  const [savedSignature, setSavedSignature] = useState(() => signatureOf(initial));
  const [activeDay, setActiveDay] = useState(0);
  const [pickerDay, setPickerDay] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [rangeConfirmOpen, setRangeConfirmOpen] = useState(false);
  const [pendingRange, setPendingRange] = useState<{ startDate: string; endDate: string } | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const [smartPending, setSmartPending] = useState(false);
  const [rerollingStopId, setRerollingStopId] = useState<string | null>(null);
  const [notes, setNotes] = useState<string[]>([]);

  // Catatan dari "Susunkan itinerary" di halaman daftar (dibawa lewat sessionStorage).
  useEffect(() => {
    const key = `itinerary-notes:${data.itinerary.id}`;
    try {
      const stored = sessionStorage.getItem(key);
      if (stored) {
        sessionStorage.removeItem(key);
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- sekali saat dibuka, dari sessionStorage
          setNotes(parsed.filter((note): note is string => typeof note === "string"));
        }
      }
    } catch {
      /* sessionStorage tidak tersedia: lewati */
    }
  }, [data.itinerary.id]);

  const summary = summarizeItinerary(draft);
  const headerParsed = parseItineraryCreateInput({
    title: draft.title,
    startDate: draft.startDate,
    endDate: draft.endDate,
    participants: draft.participants,
    budget: draft.budget,
  });
  const fieldErrors = headerParsed.ok ? {} : (headerParsed.fieldErrors ?? {});
  const dirty = signatureOf(draft) !== savedSignature;
  const dropped = pendingRange ? droppedDays(pendingRange.startDate, pendingRange.endDate, draft.days) : [];

  function patchHeader(patch: Partial<Pick<Itinerary, "title" | "participants" | "budget">>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function applyRange(startDate: string, endDate: string) {
    const days = buildItineraryDays(startDate, endDate, draft.days);
    setDraft((current) => ({ ...current, startDate, endDate, days }));
    setActiveDay((index) => Math.min(index, Math.max(days.length - 1, 0)));
    setPickerDay(null);
  }

  function requestRange(startDate: string, endDate: string) {
    if (dateRangeLength(startDate, endDate) > ITINERARY_MAX_DAYS) {
      // Tetap tampilkan nilai agar pesan validasi rentang muncul; hari lama dipertahankan.
      setDraft((current) => ({ ...current, startDate, endDate }));
      return;
    }
    const removed = droppedDays(startDate, endDate, draft.days);
    if (removed.length > 0) {
      setPendingRange({ startDate, endDate });
      setRangeConfirmOpen(true);
      return;
    }
    applyRange(startDate, endDate);
  }

  function handleStartDate(value: string) {
    if (!isValidDateString(value)) return;
    const endDate = value > draft.endDate ? value : draft.endDate;
    requestRange(value, endDate);
  }

  function handleEndDate(value: string) {
    if (!isValidDateString(value)) return;
    const endDate = value < draft.startDate ? draft.startDate : value;
    requestRange(draft.startDate, endDate);
  }

  function updateDay(dayIndex: number, updater: (day: Itinerary["days"][number]) => Itinerary["days"][number]) {
    setDraft((current) => ({
      ...current,
      days: current.days.map((day, index) => (index === dayIndex ? updater(day) : day)),
    }));
  }

  function updateStop(dayIndex: number, stopIndex: number, patch: Partial<ItineraryStop>) {
    updateDay(dayIndex, (day) => ({
      ...day,
      stops: day.stops.map((stop, index) => (index === stopIndex ? { ...stop, ...patch } : stop)),
    }));
  }

  function removeStop(dayIndex: number, stopIndex: number) {
    updateDay(dayIndex, (day) => ({
      ...day,
      stops: day.stops.filter((_, index) => index !== stopIndex),
    }));
    setToast(`Destinasi dihapus dari Hari ${dayIndex + 1}.`);
  }

  function moveStop(dayIndex: number, stopIndex: number, direction: "up" | "down") {
    updateDay(dayIndex, (day) => {
      const target = direction === "up" ? stopIndex - 1 : stopIndex + 1;
      if (target < 0 || target >= day.stops.length) return day;
      const stops = [...day.stops];
      [stops[stopIndex], stops[target]] = [stops[target], stops[stopIndex]];
      return { ...day, stops };
    });
  }

  function handleAddDestination(option: ItineraryDestinationOption) {
    if (pickerDay === null) return;
    const stop = destinationOptionToStop(option, draft.days[pickerDay]);
    updateDay(pickerDay, (day) => ({ ...day, stops: [...day.stops, stop] }));
    setToast(`${option.name} ditambahkan ke Hari ${pickerDay + 1}.`);
    setPickerDay(null);
  }

  function selectDay(index: number) {
    setActiveDay(index);
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-itinerary-day="${index}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function applySaved(itinerary: ItineraryListItem): Itinerary {
    const updated = toDraft(itinerary);
    setDraft(updated);
    setSavedSignature(signatureOf(updated));
    setActiveDay((index) => Math.min(index, Math.max(updated.days.length - 1, 0)));
    return updated;
  }

  /** Simpan draft ke backend. Return itinerary tersimpan, atau null kalau gagal. */
  async function saveDraft(): Promise<Itinerary | null> {
    setFailure("");
    const parsed = parseItinerarySaveInput(draft);
    if (!parsed.ok) {
      setFailure(parsed.message);
      return null;
    }
    const result = await saveItineraryAction(draft.id, parsed.value);
    if (result.ok && result.itinerary) return applySaved(result.itinerary);
    setFailure(result.message);
    return null;
  }

  async function handleSave() {
    setPending(true);
    const saved = await saveDraft();
    setPending(false);
    if (saved) {
      setToast("Itinerary tersimpan.");
      router.refresh();
    }
  }

  /** Acak ulang jadwal otomatis. Perubahan yang belum disimpan disimpan dulu supaya tidak hilang. */
  async function handleRegenerate(input: ItineraryRegenerateInput): Promise<boolean> {
    setSmartPending(true);
    try {
      if (dirty && !(await saveDraft())) return false;
      const result = await regenerateItineraryAction(draft.id, input);
      if (!result.ok || !result.itinerary) {
        setFailure(result.message);
        return false;
      }
      applySaved(result.itinerary);
      setNotes(result.notes ?? []);
      setToast(result.message);
      router.refresh();
      return true;
    } finally {
      setSmartPending(false);
    }
  }

  /** Ganti satu destinasi dengan alternatif dari sistem. */
  async function handleReroll(dayIndex: number, stopIndex: number) {
    const stop = draft.days[dayIndex]?.stops[stopIndex];
    if (!stop) return;
    setRerollingStopId(stop.id);
    try {
      let current: Itinerary = draft;
      if (dirty) {
        const saved = await saveDraft();
        if (!saved) return;
        current = saved;
      }
      const target = current.days[dayIndex]?.stops[stopIndex];
      const itemId = target ? backendItemId(target) : null;
      if (itemId === null) {
        setFailure("Simpan itinerary dulu sebelum mengganti destinasi ini.");
        return;
      }
      const result = await rerollStopAction(draft.id, itemId);
      if (!result.ok || !result.itinerary) {
        setFailure(result.message);
        return;
      }
      const updated = applySaved(result.itinerary);
      const replacement = updated.days[dayIndex]?.stops.find((s) => s.id === String(itemId));
      setToast(
        replacement ? `${target?.destinationName} diganti ${replacement.destinationName}.` : result.message
      );
      router.refresh();
    } finally {
      setRerollingStopId(null);
    }
  }

  function backToList() {
    // Navigasi penuh supaya daftar selalu membaca store terbaru.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/itinerary");
  }

  function handleCancel() {
    if (dirty) setDiscardOpen(true);
    else backToList();
  }

  return (
    <article ref={rootRef}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/" className="rounded transition-colors hover:text-primary">
          Beranda
        </Link>
        <span aria-hidden="true" className="mx-1.5">
          /
        </span>
        <span className="text-ink">Builder Itinerary</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Susun itinerary</h1>
        <p className="mt-2 text-[15px] text-muted sm:text-base">
          {draft.title || "Itinerary"} · Seluruh biaya diisi sebagai estimasi per orang.
        </p>
        <Link
          href="/itinerary"
          prefetch={false}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            backToList();
          }}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
        >
          <PublicIcon name="arrowRight" className="h-4 w-4 rotate-180" strokeWidth={2} />
          Daftar itinerary
        </Link>
      </div>

      <ItineraryTripInfoCard
        draft={draft}
        errors={fieldErrors}
        disabled={pending}
        onChange={patchHeader}
        onStartDateChange={handleStartDate}
        onEndDateChange={handleEndDate}
      />

      <SmartItineraryBar
        preferences={draft.preferences}
        categories={data.categories}
        autoCount={draft.days.reduce((sum, day) => sum + day.stops.filter((s) => s.source === "AUTO").length, 0)}
        manualCount={draft.days.reduce((sum, day) => sum + day.stops.filter((s) => s.source !== "AUTO").length, 0)}
        notes={notes}
        pending={smartPending}
        disabled={pending || rerollingStopId !== null || !headerParsed.ok}
        onRegenerate={handleRegenerate}
        onDismissNotes={() => setNotes([])}
      />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-8">
          <ItineraryDayTabs days={draft.days} activeDay={activeDay} onSelect={selectDay} />

          <div className="mt-5 space-y-8">
            {draft.days.map((day, index) => (
              <ItineraryDaySection
                key={day.date}
                day={day}
                index={index}
                activeDay={activeDay}
                summary={summary}
                participants={draft.participants}
                generatedAt={data.generatedAt}
                disabled={pending || smartPending}
                rerollingStopId={rerollingStopId}
                onAdd={() => setPickerDay(index)}
                onUpdateStop={(stopIndex, patch) => updateStop(index, stopIndex, patch)}
                onRemoveStop={(stopIndex) => removeStop(index, stopIndex)}
                onMoveStop={(stopIndex, direction) => moveStop(index, stopIndex, direction)}
                onRerollStop={(stopIndex) => handleReroll(index, stopIndex)}
              />
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <ItineraryValidationBanner days={draft.days} />

            {failure && (
              <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                {failure}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button
                type="button"
                onClick={handleSave}
                disabled={pending || !headerParsed.ok}
                className="h-12 rounded-xl px-6"
              >
                {pending ? (
                  <PublicIcon name="refresh" className="h-4 w-4 animate-spin" />
                ) : (
                  <PublicIcon name="check" className="h-4 w-4" strokeWidth={2.2} />
                )}
                {pending ? "Menyimpan…" : "Simpan itinerary"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={handleCancel}
                disabled={pending}
                className="h-12 rounded-xl px-6 text-muted"
              >
                Batal
              </Button>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <ItineraryBudgetSummary summary={summary} days={draft.days} participants={draft.participants} />
        </div>
      </div>

      {pickerDay !== null && (
        <DestinationPickerDialog
          day={draft.days[pickerDay]}
          dayNumber={pickerDay + 1}
          options={data.destinations}
          onClose={() => setPickerDay(null)}
          onSelect={handleAddDestination}
        />
      )}

      {rangeConfirmOpen && pendingRange && (
        <ItineraryDialogShell
          onClose={() => {
            setRangeConfirmOpen(false);
            setPendingRange(null);
          }}
          title="Ubah rentang tanggal?"
          description="Jadwal di luar rentang baru akan dihapus."
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRangeConfirmOpen(false);
                  setPendingRange(null);
                }}
              >
                Batal
              </Button>
              <Button
                type="button"
                className="bg-danger hover:bg-danger/90 active:bg-danger"
                onClick={() => {
                  applyRange(pendingRange.startDate, pendingRange.endDate);
                  setRangeConfirmOpen(false);
                  setPendingRange(null);
                }}
              >
                Terapkan & hapus jadwal
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink">
            Rentang baru: {formatItineraryDate(pendingRange.startDate)} –{" "}
            {formatItineraryDate(pendingRange.endDate)}.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            {dropped.map((day) => (
              <li key={day.date} className="flex items-start gap-2">
                <PublicIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                {formatItineraryDate(day.date)} · {day.stops.length} destinasi akan dihapus.
              </li>
            ))}
          </ul>
        </ItineraryDialogShell>
      )}

      {discardOpen && (
        <ItineraryDialogShell
          onClose={() => setDiscardOpen(false)}
          title="Buang perubahan?"
          description="Perubahan yang belum disimpan akan hilang."
          footer={
            <>
              <Button type="button" variant="outline" onClick={() => setDiscardOpen(false)}>
                Lanjut mengubah
              </Button>
              <Button
                type="button"
                className="bg-danger hover:bg-danger/90 active:bg-danger"
                onClick={backToList}
              >
                Buang & kembali
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted">
            Anda memiliki perubahan pada informasi perjalanan atau jadwal yang belum disimpan.
          </p>
        </ItineraryDialogShell>
      )}

      <NoticeToast message={toast} onDismiss={() => setToast(null)} />
    </article>
  );
}
