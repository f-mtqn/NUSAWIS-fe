"use client";

import { useState, type InputHTMLAttributes } from "react";
import { AffixInput } from "./FormField";

export function PasswordToggle({ visible, onToggle, label }: { visible: boolean; onToggle: () => void; label: string }) {
  const text = visible ? "Sembunyikan" : "Tampilkan";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${text} ${label.toLowerCase()}`}
      className="ml-2 shrink-0 text-sm font-medium text-primary hover:text-brand-hover"
    >
      {text}
    </button>
  );
}

export function PasswordInput({
  label,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "prefix"> & { label: string; invalid?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <AffixInput
      {...props}
      type={visible ? "text" : "password"}
      suffix={<PasswordToggle visible={visible} onToggle={() => setVisible((v) => !v)} label={label} />}
    />
  );
}
