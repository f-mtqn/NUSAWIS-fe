"use client";

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/utils/cn";
import { formatNumber, niceCeil } from "@/utils/format";

export interface TrendPoint {
  /** Label sumbu X, mis. "20" */
  label: string;
  /** Label lengkap untuk tooltip & tabel, mis. "Sen, 20 Okt" */
  fullLabel: string;
  value: number;
}

/**
 * Grafik garis responsif tanpa library.
 * - SVG memakai viewBox 0–100 + preserveAspectRatio="none" sehingga lebarnya
 *   mengikuti kontainer; ketebalan garis dijaga dengan non-scaling-stroke.
 * - Titik, label, dan tooltip adalah elemen HTML yang diposisikan dengan persen,
 *   jadi tidak ikut terdistorsi.
 * - Interaksi: arahkan kursor / ketuk area grafik, atau fokus lalu tombol ← →.
 * - Pembaca layar mendapat tabel data tersembunyi.
 */
export default function TrendChart({
  points,
  unit,
  ariaLabel,
  reference,
  domain,
  valueFormat,
  className,
}: {
  points: TrendPoint[];
  /** Satuan untuk tooltip, mis. "kunjungan" */
  unit: string;
  ariaLabel: string;
  /** Garis acuan putus-putus opsional, mis. rata-rata harian */
  reference?: { value: number; label: string };
  /**
   * Batas sumbu Y opsional. Tanpa `domain`, sumbu dimulai dari 0 dan berakhir di
   * angka bulat di atas nilai tertinggi (perilaku lama). `max` dipakai apa adanya,
   * mis. tren rating 4,0–5,0.
   */
  domain?: { min?: number; max?: number };
  /** Format label sumbu, tooltip, dan tabel pembaca layar. Bawaan: formatNumber. */
  valueFormat?: (value: number) => string;
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const tableId = useId();

  const n = points.length;
  const domainMin = domain?.min ?? 0;
  const max =
    domain?.max ??
    niceCeil(Math.max(...points.map((p) => p.value), reference?.value ?? 0, 0));
  const span = Math.max(max - domainMin, Number.EPSILON);
  const ticks = [max, domainMin + (max - domainMin) / 2, domainMin];
  const formatValue = valueFormat ?? formatNumber;

  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => Math.min(100, Math.max(0, 100 - ((v - domainMin) / span) * 100));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.value)}`).join(" ");
  const areaPath = `${linePath} L${x(n - 1)},100 L${x(0)},100 Z`;

  // Jarangkan label X bila titik banyak (mis. periode sebulan)
  const labelEvery = n > 14 ? Math.ceil(n / 7) : 1;

  const indexFromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    return Math.round(ratio * (n - 1));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const current = active ?? -1;
    if (e.key === "ArrowRight") setActive(Math.min(current + 1, n - 1));
    else if (e.key === "ArrowLeft") setActive(Math.max(current <= 0 ? 0 : current - 1, 0));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const activePoint = active !== null ? points[active] : null;
  const activeX = active !== null ? x(active) : 0;

  return (
    <figure className={cn("w-full", className)}>
      <div className="flex gap-2 sm:gap-3">
        {/* Sumbu Y */}
        <div aria-hidden="true" className="relative h-44 w-10 shrink-0 text-right text-[11px] text-muted sm:h-56 sm:w-12">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ top: `${y(t)}%` }}>
              {formatValue(t)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          {/* Area plot */}
          <div
            role="group"
            tabIndex={0}
            aria-label={`${ariaLabel}. Gunakan tombol panah kiri dan kanan untuk melihat nilai per hari.`}
            aria-describedby={tableId}
            onPointerMove={(e) => setActive(indexFromPointer(e))}
            onPointerDown={(e) => setActive(indexFromPointer(e))}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            className="relative h-44 cursor-crosshair touch-pan-y rounded-sm outline-offset-4 sm:h-56"
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              {ticks.map((t) => (
                <line
                  key={t}
                  x1="0"
                  x2="100"
                  y1={y(t)}
                  y2={y(t)}
                  vectorEffect="non-scaling-stroke"
                  className={t === 0 ? "stroke-slate-300" : "stroke-slate-200"}
                  strokeDasharray={t === 0 ? undefined : "4 4"}
                  strokeWidth={1}
                />
              ))}
              <path d={areaPath} className="fill-primary/10" />
              {reference && (
                <line
                  x1="0"
                  x2="100"
                  y1={y(reference.value)}
                  y2={y(reference.value)}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={1.25}
                  strokeDasharray="6 4"
                  className="stroke-primary/50"
                />
              )}
              <path
                d={linePath}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                className="stroke-primary"
              />
              {activePoint && (
                <line
                  x1={activeX}
                  x2={activeX}
                  y1="0"
                  y2="100"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={1}
                  className="stroke-slate-400"
                />
              )}
            </svg>

            {reference && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1 -translate-y-[calc(100%+2px)] rounded bg-white/85 px-1 text-[10px] font-medium text-primary-strong sm:text-[11px]"
                style={{ top: `${y(reference.value)}%` }}
              >
                {reference.label}
              </span>
            )}

            {/* Titik data */}
            {points.map((p, i) => (
              <span
                key={p.fullLabel}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary shadow-sm transition-all",
                  active === i ? "h-3.5 w-3.5 ring-4 ring-primary/20" : "h-2.5 w-2.5",
                  n > 14 && active !== i && "opacity-0"
                )}
                style={{ left: `${x(i)}%`, top: `${y(p.value)}%` }}
              />
            ))}

            {/* Tooltip */}
            {activePoint && (
              <div
                aria-live="polite"
                className={cn(
                  "pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg",
                  activeX < 15 ? "translate-x-0" : activeX > 85 ? "-translate-x-full" : "-translate-x-1/2"
                )}
                style={{ left: `${activeX}%`, top: `calc(${y(activePoint.value)}% - 3.25rem)` }}
              >
                <p className="text-white/70">{activePoint.fullLabel}</p>
                <p className="font-semibold tabular-nums">
                  {formatValue(activePoint.value)} {unit}
                </p>
              </div>
            )}
          </div>

          {/* Sumbu X */}
          <div aria-hidden="true" className="relative mt-2 h-5 text-[11px] text-muted">
            {points.map((p, i) =>
              i % labelEvery === 0 || i === n - 1 ? (
                <span
                  key={p.fullLabel}
                  className={cn(
                    "absolute tabular-nums",
                    i === 0 ? "translate-x-0" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2",
                    active === i && "font-semibold text-ink"
                  )}
                  style={{ left: `${x(i)}%` }}
                >
                  {p.label}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {/* Tabel data untuk pembaca layar. Dibungkus div: <table> mengabaikan width:1px dari sr-only
          sehingga bisa melebarkan halaman. */}
      <div className="sr-only">
        <table id={tableId}>
          <caption>{ariaLabel}</caption>
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Jumlah {unit}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.fullLabel}>
                <th scope="row">{p.fullLabel}</th>
                <td>{formatValue(p.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
