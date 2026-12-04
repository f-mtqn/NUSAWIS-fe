"use client";

import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Checkbox native (aksesibel bawaan) dengan dukungan state "sebagian" (indeterminate)
 * dan area sentuh minimal 44×44px. Beri `label` yang terlihat atau `aria-label`.
 */
export function Checkbox({
  label,
  indeterminate = false,
  className,
  wrapperClassName,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  indeterminate?: boolean;
  wrapperClassName?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={cn(
        "inline-flex min-h-11 min-w-11 cursor-pointer select-none items-center gap-2.5 text-sm text-ink has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
        !label && "justify-center",
        wrapperClassName
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        className={cn(
          "size-[18px] shrink-0 cursor-pointer rounded border-line accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      {label}
    </label>
  );
}
