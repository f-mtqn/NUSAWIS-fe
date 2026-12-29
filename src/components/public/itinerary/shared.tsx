"use client";

import { useLayoutEffect, useRef, useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ItineraryStatus, ItinerarySummary } from "@/types/public";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

/** Input Rupiah: digit mentah saat fokus, ribuan bertitik saat blur. */
export function MoneyInput({
  id,
  value,
  onValueChange,
  invalid = false,
  disabled = false,
  className,
  ...aria
}: {
  id: string;
  value: number;
  onValueChange: (value: number) => void;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
}) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Titik ribuan hilang saat fokus, dan itu membatalkan pilihan teks bawaan tombol Tab. Pilih lagi
  // supaya angka yang diketik mengganti nilai lama, bukan menempel di belakangnya.
  useLayoutEffect(() => {
    if (focused) inputRef.current?.select();
  }, [focused]);

  return (
    <div
      className={cn(
        "flex min-h-11 w-full min-w-0 items-center overflow-hidden rounded-lg border bg-white transition-colors",
        disabled && "cursor-not-allowed bg-slate-50 text-muted",
        invalid
          ? "border-danger focus-within:border-danger focus-within:ring-2 focus-within:ring-danger/20"
          : "border-line hover:border-slate-400 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
        className
      )}
    >
      <span className="shrink-0 pl-3 text-sm font-medium text-muted">Rp</span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        value={focused ? String(value) : formatNumber(value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          onValueChange(Number(digits || 0));
        }}
        className="h-11 w-full min-w-0 bg-transparent px-2 text-sm text-ink outline-none placeholder:text-muted/70 disabled:cursor-not-allowed disabled:text-muted"
        {...aria}
      />
    </div>
  );
}

/** Bar progres budget; penuh dan merah saat melebihi batas. */
export function BudgetMeter({ summary, className }: { summary: ItinerarySummary; className?: string }) {
  const width = Math.min(100, Math.max(0, summary.percentUsed));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={width}
      aria-valuetext={`${summary.percentUsed}% terpakai`}
      aria-label="Budget terpakai"
      className={cn("h-2 overflow-hidden rounded-full bg-slate-100", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-300", summary.status === "OVER" ? "bg-danger" : "bg-primary")}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/** Badge semantik OK / OVER. */
export function BudgetBadge({ status, className }: { status: ItineraryStatus; className?: string }) {
  return (
    <StatusBadge
      label={status}
      tone={status === "OK" ? "success" : "danger"}
      icon={
        <PublicIcon
          name={status === "OK" ? "check" : "alert"}
          className="h-3.5 w-3.5"
          strokeWidth={2.2}
        />
      }
      className={className}
    />
  );
}
