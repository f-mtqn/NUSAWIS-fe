"use client";

import { useState, type InputHTMLAttributes } from "react";
import { PasswordToggle } from "@/components/ui/PasswordInput";
import TextField from "@/components/ui/TextField";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  label?: string;
  value: string;
  onChange: (value: string) => void;
};

export default function PasswordField({ label = "Kata sandi", onChange, ...props }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      name="password"
      autoComplete="current-password"
      placeholder="Masukkan kata sandi"
      required
      {...props}
      label={label}
      type={visible ? "text" : "password"}
      onChange={(e) => onChange(e.target.value)}
      trailing={<PasswordToggle visible={visible} onToggle={() => setVisible((v) => !v)} label={label} />}
    />
  );
}
