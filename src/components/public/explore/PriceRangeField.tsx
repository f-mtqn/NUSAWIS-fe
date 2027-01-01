"use client";

import { useId, useState } from "react";
import { AffixInput } from "@/components/ui/FormField";
import { PRICE_MAX_DIGITS } from "@/lib/public-explore";
import { formatRupiah } from "@/lib/public-routes";
import type { PriceScale } from "@/types/public";
import { formatThousands } from "@/utils/format";

export default function PriceRangeField({
  name,
  scale,
  defaultValue,
}: {
  name: string;
  scale: PriceScale;
  defaultValue?: number;
}) {
  const id = useId();
  const [value, setValue] = useState<number | null>(defaultValue ?? null);
  const sliderValue = value === null ? scale.max : Math.min(value, scale.max);
  const percent = ((sliderValue - scale.min) / (scale.max - scale.min)) * 100;

  function handleType(text: string) {
    const digits = text.replace(/\D/g, "").slice(0, PRICE_MAX_DIGITS);
    setValue(digits ? Number(digits) : null);
  }

  function handleSlide(next: number) {
    setValue(next >= scale.max ? null : next);
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        Harga mulai dari, maksimal
      </label>
      <AffixInput
        id={id}
        name={name}
        prefix="Rp"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Semua harga"
        value={value === null ? "" : formatThousands(String(value))}
        onChange={(e) => handleType(e.target.value)}
      />
      <div className="relative mt-1 h-11">
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-primary" style={{ width: `calc(${percent / 100} * (100% - 1.25rem) + 0.625rem)` }} />
        </div>
        <input
          type="range"
          aria-label="Geser batas harga mulai"
          min={scale.min}
          max={scale.max}
          step={scale.step}
          value={sliderValue}
          onChange={(e) => handleSlide(Number(e.target.value))}
          aria-valuetext={value === null ? "Semua harga" : `Maksimum ${formatRupiah(value)}`}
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
        <span>{formatRupiah(scale.max)}+</span>
      </div>
    </div>
  );
}
