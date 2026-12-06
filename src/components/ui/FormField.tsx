import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Kelas dasar input/textarea/select agar seragam di semua form. */
export function inputClasses({ invalid = false, className }: { invalid?: boolean; className?: string } = {}) {
  return cn(
    "block w-full min-w-0 rounded-lg border bg-white px-3 text-sm text-ink transition-colors placeholder:text-muted/70",
    "hover:border-slate-400 focus:outline-none focus:ring-2",
    "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted",
    invalid
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-line focus:border-primary focus:ring-primary/20",
    className
  );
}

export interface FieldA11yProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
}

/**
 * Pembungkus field: label (dengan penanda wajib), petunjuk, dan pesan error.
 * `children` menerima atribut aksesibilitas yang harus dipasang di elemen input.
 */
export function FormField({
  id,
  label,
  required,
  hint,
  error,
  labelAside,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Konten kecil di kanan label, mis. penghitung karakter */
  labelAside?: ReactNode;
  className?: string;
  children: (field: FieldA11yProps) => ReactNode;
}) {
  const hintId = hint ? `${id}-petunjuk` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
          {required && <RequiredMark />}
        </label>
        {labelAside}
      </div>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} />
    </div>
  );
}

/**
 * Grup pilihan (checkbox/radio) dengan <fieldset> + <legend>.
 * Pasang `aria-describedby` dari `describedBy` ke fieldset sudah otomatis.
 */
export function FormFieldset({
  id,
  legend,
  required,
  hint,
  error,
  legendAside,
  className,
  children,
}: {
  id: string;
  legend: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  legendAside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const hintId = hint ? `${id}-petunjuk` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
      aria-invalid={error ? true : undefined}
      className={cn("min-w-0 rounded-lg focus:outline-none", className)}
    >
      {/* <legend> harus anak langsung pertama <fieldset> agar terbaca sebagai nama grup */}
      <legend className="float-left mb-2 mr-3 text-sm font-medium text-ink">
        {legend}
        {required && <RequiredMark />}
      </legend>
      {legendAside && <div className="mb-2 flex flex-wrap items-center justify-end gap-2">{legendAside}</div>}
      <div className="clear-both">{children}</div>
      <FieldMessages hintId={hintId} hint={hint} errorId={errorId} error={error} />
    </fieldset>
  );
}

/** Input dengan imbuhan di depan/belakang, mis. "Rp" atau "orang". */
export function AffixInput({
  prefix,
  suffix,
  invalid,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { prefix?: ReactNode; suffix?: ReactNode; invalid?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-11 min-w-0 items-center overflow-hidden rounded-lg border bg-white transition-colors focus-within:ring-2 hover:border-slate-400",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-slate-50",
        invalid
          ? "border-danger focus-within:border-danger focus-within:ring-danger/20"
          : "border-line focus-within:border-primary focus-within:ring-primary/20"
      )}
    >
      {prefix && <span className="shrink-0 pl-3 text-sm font-medium text-muted">{prefix}</span>}
      <input
        className={cn(
          "h-full w-full min-w-0 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted/70 disabled:cursor-not-allowed disabled:text-muted",
          prefix && "pl-2",
          className
        )}
        {...props}
      />
      {suffix && <span className="shrink-0 pr-3 text-sm text-muted">{suffix}</span>}
    </div>
  );
}

function RequiredMark() {
  return (
    <>
      <span aria-hidden="true" className="ml-0.5 text-danger">
        *
      </span>
      <span className="sr-only"> (wajib)</span>
    </>
  );
}

function FieldMessages({
  hintId,
  hint,
  errorId,
  error,
}: {
  hintId?: string;
  hint?: ReactNode;
  errorId?: string;
  error?: string;
}) {
  return (
    <>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-danger">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="mt-px h-3.5 w-3.5 shrink-0">
            <path d="M12 8v5M12 16.5h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18" strokeLinecap="round" />
          </svg>
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </>
  );
}
