import { inputClasses } from "@/components/ui/FormField";
import { cn } from "@/utils/cn";

/** <select> native bergaya seragam, dengan status error. */
export default function SelectBox({
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  invalid,
  disabled,
  ...a11y
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: { id: string; name: string }[];
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
}) {
  return (
    <div className="relative">
      <select
        {...a11y}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={inputClasses({ invalid, className: cn("h-11 cursor-pointer appearance-none truncate pr-10", !value && "text-muted") })}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id} className="text-ink">
            {o.name}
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
  );
}
