import Link from "next/link";
import type { ReactNode } from "react";
import CrowdBadge from "@/components/public/CrowdBadge";
import PublicIcon, { type PublicIconName } from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import {
  findScheduleConflicts,
  formatBudgetNote,
  formatItineraryDateRange,
  formatItineraryWeekday,
  formatOpeningHours,
  formatTimeLabel,
  itineraryHref,
} from "@/lib/public-itinerary";
import { destinationHref, formatRupiah } from "@/lib/public-routes";
import type { ItineraryBuilderData, ItineraryStop } from "@/types/public";
import ItineraryNotes from "./ItineraryNotes";
import { BudgetBadge, BudgetMeter } from "./shared";

/** Itinerary yang sudah jadi: daftar jadwal per hari, hanya dibaca. Mengubah lewat "Edit jadwal". */
export default function ItineraryReadView({ data }: { data: ItineraryBuilderData }) {
  const { itinerary } = data;
  const { summary, days, participants } = itinerary;
  const publishedIds = new Set(data.destinations.map((destination) => destination.id));
  const editHref = itineraryHref(itinerary.slug, { edit: true });
  const hasConflict = days.some((day) => findScheduleConflicts(day).some((conflict) => conflict.type === "overlap"));

  return (
    <article className="mx-auto max-w-4xl">
      <Link
        href="/itinerary"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
      >
        <PublicIcon name="arrowRight" className="h-4 w-4 rotate-180" strokeWidth={2} />
        Daftar itinerary
      </Link>

      <header className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="min-w-0 break-words text-3xl font-bold tracking-tight text-ink sm:text-4xl">{itinerary.title}</h1>
        <Link href={editHref} className={buttonClasses({ className: "h-11 shrink-0 rounded-xl px-5" })}>
          <PublicIcon name="pencil" className="h-4 w-4" />
          Edit jadwal
        </Link>
      </header>

      <section
        aria-label="Ringkasan perjalanan"
        className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6"
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
          <Fact icon="calendar" label="Tanggal">
            {formatItineraryDateRange(itinerary.startDate, itinerary.endDate)}
          </Fact>
          <Fact icon="users" label="Peserta">
            {participants} orang
          </Fact>
          <Fact icon="mapPin" label="Tujuan">
            {summary.stopCount} tempat · {summary.dayCount} hari
          </Fact>
          <Fact icon="wallet" label="Perkiraan biaya">
            {formatRupiah(summary.total)}
            <span className="block text-xs font-normal text-muted">{formatRupiah(summary.perPersonTotal)} per orang</span>
          </Fact>
        </dl>

        {summary.budget > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-muted">
                Budget <span className="font-semibold text-ink">{formatRupiah(summary.budget)}</span> ·{" "}
                {formatBudgetNote(summary)}
              </p>
              <BudgetBadge status={summary.status} />
            </div>
            <BudgetMeter summary={summary} className="mt-3" />
          </div>
        )}
      </section>

      <ItineraryNotes itineraryId={itinerary.id} />

      {hasConflict && (
        <p className="mt-5 flex items-start gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
          <PublicIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          Ada jadwal yang jamnya bertabrakan. Perbaiki lewat Edit jadwal.
        </p>
      )}

      {summary.stopCount === 0 ? (
        <EmptyState
          className="mt-6 rounded-2xl py-12"
          icon={<PublicIcon name="calendar" className="h-8 w-8" />}
          title="Jadwal masih kosong"
          description="Tambahkan tempat yang ingin dikunjungi, atau isi otomatis dari rekomendasi."
          action={
            <Link href={editHref} className={buttonClasses({ className: "rounded-full" })}>
              Isi jadwal
            </Link>
          }
        />
      ) : (
        <>
          {days.length > 1 && (
            <nav aria-label="Pilih hari" className="mt-6 flex flex-wrap gap-2">
              {days.map((day, index) => (
                <a key={day.date} href={`#hari-${index + 1}`} className={outlinePillClasses()}>
                  Hari {index + 1}
                </a>
              ))}
            </nav>
          )}

          {days.map((day, index) => (
            <section key={day.date} id={`hari-${index + 1}`} aria-labelledby={`judul-hari-${index + 1}`} className="mt-8 scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={`judul-hari-${index + 1}`} className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                  Hari {index + 1} <span className="font-normal text-muted">· {formatItineraryWeekday(day.date)}</span>
                </h2>
                {day.stops.length > 0 && (
                  <p className="text-sm text-muted">
                    {day.stops.length} tempat · {formatRupiah(summary.days[index].total)}
                  </p>
                )}
              </div>

              {day.stops.length === 0 ? (
                <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-muted">Belum ada jadwal di hari ini.</p>
              ) : (
                <ol className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  {day.stops.map((stop) => (
                    <StopRow key={stop.id} stop={stop} linked={publishedIds.has(stop.destinationId)} />
                  ))}
                </ol>
              )}
            </section>
          ))}
        </>
      )}
    </article>
  );
}

function Fact({ icon, label, children }: { icon: PublicIconName; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <PublicIcon name={icon} className="h-4 w-4 shrink-0" />
        {label}
      </dt>
      <dd className="mt-1 text-[15px] font-semibold text-ink">{children}</dd>
    </div>
  );
}

function StopRow({
  stop,
  linked,
}: {
  stop: ItineraryStop;
  /** Destinasi yang sudah tidak terbit tidak punya halaman publik. */
  linked: boolean;
}) {
  const time = [stop.startTime, stop.endTime].filter(Boolean).map(formatTimeLabel).join(" – ");

  return (
    <li className="grid gap-x-5 gap-y-1 px-4 py-4 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:px-5">
      <p className="text-base font-bold tabular-nums text-primary-strong">{time || "Jam belum diisi"}</p>
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-snug text-ink">
          {linked ? (
            <Link href={destinationHref(stop.destinationSlug)} className="hover:text-primary hover:underline">
              {stop.destinationName}
            </Link>
          ) : (
            stop.destinationName
          )}
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          {stop.category.name} · Kec. {stop.district.name} · {formatOpeningHours(stop.openingHours, true)}
        </p>
        {stop.reason && <p className="mt-1 text-sm text-muted">Dipilih karena: {stop.reason}</p>}
        {stop.crowdLevel && <CrowdBadge level={stop.crowdLevel} className="mt-2" />}
      </div>
      <p className="text-sm font-semibold text-ink sm:text-right">
        {stop.costPerPerson > 0 ? formatRupiah(stop.costPerPerson) : "Gratis"}
        {stop.costPerPerson > 0 && <span className="font-normal text-muted sm:block"> per orang</span>}
      </p>
    </li>
  );
}
