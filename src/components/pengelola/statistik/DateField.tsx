"use client";

import { useEffect, useId, useRef, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { inputClasses } from "@/components/ui/FormField";
import { cn } from "@/utils/cn";
import { formatDateLong } from "@/utils/format";

/**
 * Field tanggal yang menampilkan tanggal panjang ("20 Oktober 2026") dan
 * membuka pemilih tanggal native di panel kecil.
 */
export default function DateField({
  id,
  label,
  value,
  min,
  max,
  error,
  onChange,
}: {
  id: string;
  label: string;
  /** "YYYY-MM-DD" */
  value: string;
  min?: string;
  max?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const panelId = useId();
  const errorId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    inputRef.current?.focus();
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative min-w-0"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          close();
        }
      }}
    >
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex min-h-11 w-full items-center gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm text-ink transition-colors",
          "hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          error ? "border-danger" : open ? "border-primary ring-2 ring-primary/20" : "border-line"
        )}
      >
        <AdminIcon name="calendar" className="h-4 w-4 shrink-0 text-muted" />
        <span className="min-w-0 flex-1 truncate font-medium">
          {value ? formatDateLong(value) : "Pilih tanggal"}
        </span>
        <AdminIcon
          name="chevronDown"
          className={cn("h-4 w-4 shrink-0 text-muted transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={`Pilih ${label}`}
          className="absolute left-0 top-full z-30 mt-2 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/10"
        >
          <input
            ref={inputRef}
            type="date"
            value={value}
            min={min}
            max={max}
            onChange={(event) => onChange(event.target.value)}
            className={inputClasses({ className: "h-11" })}
          />
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="secondary" onClick={() => close()} className="h-11 lg:h-9">
              Selesai
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
