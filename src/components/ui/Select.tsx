import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface SelectOption {
  value: string;
  label: string;
}

/**
 * <select> native bergaya seragam dengan label terlihat.
 * Native dipilih agar keyboard, pembaca layar, dan picker seluler bekerja tanpa JS tambahan.
 */
export function Select({
  label,
  options,
  placeholder,
  hint,
  error,
  className,
  wrapperClassName,
  id,
  ...props
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string;
  options: SelectOption[];
  /** Opsi pertama bernilai "" (mis. "Semua kategori") */
  placeholder?: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const hintId = hint || error ? `${selectId}-hint` : undefined;

  return (
    <div className={cn("min-w-0", wrapperClassName)}>
      <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-describedby={hintId}
          aria-invalid={error ? true : undefined}
          className={cn(
            "h-11 w-full cursor-pointer appearance-none truncate rounded-lg border border-line bg-white pl-3 pr-10 text-sm text-ink transition-colors",
            "hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
            "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted",
            error && "border-danger",
            className
          )}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      {(error || hint) && (
        <p id={hintId} className={cn("mt-1.5 text-xs", error ? "font-medium text-danger" : "text-muted")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
