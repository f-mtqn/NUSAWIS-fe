import Link from "next/link";
import PublicIcon from "@/components/public/PublicIcon";
import { formatItineraryDateRange, formatItineraryMeta, itineraryHref } from "@/lib/public-itinerary";
import type { ItineraryListItem } from "@/types/public";
import ItineraryBudgetStatus from "./ItineraryBudgetStatus";

/** Baris kartu itinerary; tiga kolom di desktop, bertumpuk di mobile/tablet. */
export default function ItineraryCard({
  itinerary,
  onRename,
  onDelete,
}: {
  itinerary: ItineraryListItem;
  onRename: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_14px_34px_-18px_rgba(15,23,42,0.28)] sm:p-6 lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-6 lg:space-y-0">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted lg:hidden">
          Judul dan tanggal
        </p>
        <h3 className="mt-1 text-lg font-semibold leading-snug text-ink lg:mt-0">
          <Link
            href={itineraryHref(itinerary.slug)}
            className="rounded transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            {itinerary.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <PublicIcon name="calendar" className="h-4 w-4 shrink-0" />
          <time dateTime={itinerary.startDate}>{formatItineraryDateRange(itinerary.startDate, itinerary.endDate)}</time>
        </p>
      </div>

      <div className="mt-4 min-w-0 lg:mt-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted lg:hidden">
          Peserta dan durasi
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink lg:mt-0">
          <PublicIcon name="users" className="h-4 w-4 shrink-0 text-muted" />
          {formatItineraryMeta(itinerary)}
        </p>
      </div>

      <div className="mt-4 min-w-0 lg:mt-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted lg:hidden">
          Status budget
        </p>
        <div className="mt-1 lg:mt-0">
          <ItineraryBudgetStatus summary={itinerary.summary} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3 lg:col-span-3">
        <Link
          href={itineraryHref(itinerary.slug)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft hover:text-primary-strong lg:min-h-9"
        >
          Lihat jadwal
          <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
        </Link>
        <button
          type="button"
          onClick={onRename}
          aria-label={`Ubah judul ${itinerary.title}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition-colors hover:bg-slate-100 hover:text-ink lg:min-h-9"
        >
          <PublicIcon name="pencil" className="h-4 w-4" />
          Ubah judul
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Hapus ${itinerary.title}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition-colors hover:bg-danger-soft hover:text-danger lg:min-h-9"
        >
          <PublicIcon name="trash" className="h-4 w-4" />
          Hapus
        </button>
      </div>
    </article>
  );
}
