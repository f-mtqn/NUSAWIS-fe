"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { isInsideBounds, projectPoint, unprojectPoint } from "@/lib/admin-destination-form";
import type { DistrictOption, GeoBounds, GeoPoint } from "@/types/admin";
import { cn } from "@/utils/cn";

/** Pergeseran pin per tombol panah (derajat); Shift = 5× */
const KEY_STEP = 0.002;

/**
 * Peta skematis wilayah Kabupaten (tanpa pustaka/tile eksternal).
 * Posisi dihitung linear dari batas wilayah, cukup akurat untuk area kabupaten.
 * Mode interaktif: klik/ketuk untuk menaruh pin, panah untuk menggeser.
 */
export default function RegionMap({
  bounds,
  districts,
  point,
  highlightDistrictId,
  onPick,
  label,
  className,
  describedBy,
}: {
  bounds: GeoBounds;
  districts: DistrictOption[];
  point: GeoPoint | null;
  highlightDistrictId?: string;
  /** Bila diisi, peta menjadi interaktif */
  onPick?: (point: GeoPoint) => void;
  label: string;
  className?: string;
  describedBy?: string;
}) {
  const interactive = Boolean(onPick);
  const pinVisible = point && isInsideBounds(point, bounds);
  const pin = pinVisible ? projectPoint(point, bounds) : null;

  const pickFromPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!onPick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onPick(unprojectPoint((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, bounds));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onPick) return;
    const step = KEY_STEP * (e.shiftKey ? 5 : 1);
    const base = pinVisible
      ? point
      : { lat: (bounds.north + bounds.south) / 2, lng: (bounds.east + bounds.west) / 2 };
    const moves: Record<string, [number, number]> = {
      ArrowUp: [step, 0],
      ArrowDown: [-step, 0],
      ArrowLeft: [0, -step],
      ArrowRight: [0, step],
      Enter: [0, 0],
      " ": [0, 0],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    const next = { lat: base.lat + move[0], lng: base.lng + move[1] };
    const p = projectPoint(next, bounds);
    onPick(unprojectPoint(p.x, p.y, bounds));
  };

  return (
    <div
      role={interactive ? "application" : "img"}
      aria-label={label}
      aria-describedby={describedBy}
      aria-roledescription={interactive ? "peta pemilih titik" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onPointerDown={interactive ? pickFromPointer : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      className={cn(
        "relative isolate w-full touch-none select-none overflow-hidden rounded-lg border border-slate-200 bg-slate-50",
        "bg-[linear-gradient(to_right,rgb(148_163_184/0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgb(148_163_184/0.18)_1px,transparent_1px)] bg-[size:10%_10%]",
        interactive && "cursor-crosshair focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        className
      )}
    >
      {/* Wilayah, sungai, dan jalan (dekoratif) */}
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 -z-10 h-full w-full">
        <path
          d="M6 18 L28 6 L55 9 L82 4 L95 22 L92 48 L97 74 L80 94 L52 90 L30 96 L8 82 L4 54 Z"
          className="fill-primary-soft stroke-primary-muted"
          strokeWidth={0.6}
        />
        <path d="M0 62 C18 55 30 70 46 60 S74 40 100 46" fill="none" className="stroke-primary-muted" strokeWidth={2.2} />
        <path d="M12 30 L40 44 L62 38 L88 70" fill="none" stroke="rgb(148 163 184 / 0.6)" strokeWidth={0.8} strokeDasharray="2 1.5" />
      </svg>

      {districts.map((d) => {
        const p = projectPoint(d.center, bounds);
        const active = d.id === highlightDistrictId;
        return (
          <span
            key={d.id}
            aria-hidden="true"
            style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
            className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5"
          >
            <span className={cn("h-2 w-2 rounded-full ring-2 ring-white", active ? "bg-primary" : "bg-slate-400")} />
            <span
              className={cn(
                "whitespace-nowrap rounded px-1 text-[10px] font-medium leading-tight sm:text-[11px]",
                active ? "bg-white/90 text-primary-strong" : "text-slate-500"
              )}
            >
              {d.name}
            </span>
          </span>
        );
      })}

      {pin && (
        <span
          aria-hidden="true"
          style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-[left,top] duration-150 motion-reduce:transition-none"
        >
          <svg viewBox="0 0 24 32" className="h-9 w-7 drop-shadow-md">
            <path d="M12 31s10-10.4 10-18.5A10 10 0 0 0 2 12.5C2 20.6 12 31 12 31z" className="fill-primary stroke-white" strokeWidth={1.5} />
            <circle cx="12" cy="12.5" r="3.8" fill="white" />
          </svg>
        </span>
      )}
    </div>
  );
}
