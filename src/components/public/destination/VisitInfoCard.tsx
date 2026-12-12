"use client";

import { useEffect, useId, useRef, useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { formatVisitHours } from "@/lib/public-destination";
import { formatPriceRange, formatRupiah } from "@/lib/public-routes";
import type { DestinationVisitInfo } from "@/types/public";

/** Kartu jam buka, harga, dan kontak pengelola (dengan disclosure kontak). */
export default function VisitInfoCard({ visit }: { visit: DestinationVisitInfo }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(visit.contact.email);
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="informasi-kunjungan"
      className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6"
    >
      <h2 id="informasi-kunjungan" className="text-lg font-semibold tracking-tight text-ink">
        Informasi kunjungan
      </h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
          <dt className="text-muted">Jam buka</dt>
          <dd className="font-medium text-ink">{formatVisitHours(visit)}</dd>
        </div>

        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
          <dt className="text-muted">Harga</dt>
          <dd>
            <p className="font-medium text-ink">
              {formatPriceRange(visit.price)} {visit.priceUnit}
            </p>
            {visit.priceBreakdown.length > 0 && (
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                {visit.priceBreakdown.map((item, index) => (
                  <span key={item.label}>
                    {index > 0 ? " · " : ""}
                    {item.label}: {formatRupiah(item.price)}
                  </span>
                ))}
              </p>
            )}
          </dd>
        </div>

        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
          <dt className="text-muted">Kontak</dt>
          <dd className="font-medium text-ink">{visit.contact.phone}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={panelId}
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-primary transition-colors hover:text-primary-strong"
      >
        Hubungi pengelola
        <PublicIcon name="arrowRight" className="h-4 w-4" strokeWidth={2} />
      </button>

      {open && (
        <div id={panelId} className="mt-2 rounded-xl border border-slate-200 bg-white p-4">
          <dl className="space-y-2.5 text-sm">
            <div className="flex items-start gap-2.5">
              <PublicIcon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <dt className="text-xs text-muted">Telepon</dt>
                <dd className="font-medium text-ink">{visit.contact.phone}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <PublicIcon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <dt className="text-xs text-muted">Email</dt>
                <dd className="break-all font-medium text-ink">{visit.contact.email}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <PublicIcon name="copy" className="h-3.5 w-3.5" />
              {copied ? "Email tersalin" : "Salin email"}
            </button>
            <p role="status" className="text-xs text-muted">
              Nomor dan email adalah data contoh.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
