"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Sakelar aktif/nonaktif (WAI-ARIA `role="switch"`), area sentuh minimal 44px.
 * Dikontrol penuh: pemanggil boleh menunda perubahan (mis. menunggu konfirmasi).
 * Teks di `children` ikut menjadi nama aksesibel; tanpa teks, beri `aria-label`.
 */
export function Switch({
  checked,
  onCheckedChange,
  children,
  disabled,
  pending,
  className,
  ...aria
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
  disabled?: boolean;
  /** Sedang menyimpan: sakelar nonaktif sementara dan diberi aria-busy */
  pending?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-busy={pending || undefined}
      disabled={disabled || pending}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "group inline-flex min-h-11 items-center gap-2.5 rounded-lg text-sm font-medium text-ink focus:outline-none disabled:cursor-not-allowed",
        className
      )}
      {...aria}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors",
          "group-focus-visible:ring-2 group-focus-visible:ring-primary/40 group-focus-visible:ring-offset-2",
          checked ? "bg-primary" : "bg-slate-300",
          (disabled || pending) && "opacity-50"
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none",
            checked ? "translate-x-6" : "translate-x-1",
            pending && "animate-pulse"
          )}
        />
      </span>
      {children}
    </button>
  );
}
