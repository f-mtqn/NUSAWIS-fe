"use client";

import { useId, useState } from "react";
import { formatRupiah } from "@/lib/public-routes";
import type { PriceScale } from "@/types/public";

/**
 * Slider "Harga maksimum". Warna track & thumb mengikuti token primary lewat
 * `accent-color` (didukung semua browser modern), area sentuh setinggi 44px.
 * Nilai = batas atas skala berarti "Semua harga": input tidak diberi `name`
 * sehingga tidak ikut terkirim ke URL.
 */
export default function PriceRangeField({
  name,
  scale,
  defaultValue,
}: {
  name: string;
  scale: PriceScale;
  /** undefined = Semua harga */
  defaultValue?: number;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue ?? scale.max);
  const isAll = value >= scale.max;
  const percent = ((value - scale.min) / (scale.max - scale.min)) * 100;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          Harga maksimum
        </label>
        {isAll && <span className="text-xs text-muted">Semua harga</span>}
      </div>
      <output htmlFor={id} className="mt-2 block text-[15px] font-medium text-ink" aria-live="polite">
        {formatRupiah(value)}
      </output>
      {/* Track tipis digambar terpisah; input transparen setinggi 44px di atasnya = area sentuh */}
      <div className="relative mt-1 h-11">
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-slate-200">
          {/* Lebar mengikuti pusat thumb (20px) */}
          <div className="h-full rounded-full bg-primary" style={{ width: `calc(${percent / 100} * (100% - 1.25rem) + 0.625rem)` }} />
        </div>
        <input
          id={id}
          type="range"
          name={isAll ? undefined : name}
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-valuetext={isAll ? "Semua harga" : `Maksimum ${formatRupiah(value)}`}
          className={[
            "absolute inset-0 h-11 w-full cursor-pointer appearance-none bg-transparent accent-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-lg",
            "[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent",
            "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full",
            "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-primary",
            "[&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(15,23,42,0.35)] [&::-webkit-slider-thumb]:transition-transform active:[&::-webkit-slider-thumb]:scale-110",
            "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2",
            "[&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:shadow",
          ].join(" ")}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{formatRupiah(scale.min)}</span>
        <span>{formatRupiah(scale.max)}</span>
      </div>
    </div>
  );
}
