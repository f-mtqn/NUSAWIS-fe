"use client";

import { useState } from "react";
import { FormField, inputClasses } from "@/components/ui/FormField";
import FormDialog from "@/components/ui/FormDialog";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { NAME_MAX_LENGTH, PASSWORD_HINT, PASSWORD_MAX_LENGTH } from "@/lib/account";
import { ACCOUNT_ROLES, ROLE_META, coerceAccountCreate, validateAccountCreate } from "@/lib/admin-accounts";
import type { AccountCreateInput } from "@/types/admin";
import type { UserRole } from "@/types/auth";
import type { AccountActions } from "./types";
import { useAccountMutation } from "./useAccountMutation";

const EMPTY: AccountCreateInput = { name: "", email: "", password: "", role: "PENGELOLA" };

/** Tambah akun dengan peran apa pun (SDD 7.9), umumnya untuk Pengelola. */
export default function CreateAccountDialog({
  open,
  onClose,
  onDone,
  create,
}: {
  open: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
  create: AccountActions["create"];
}) {
  const [form, setForm] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const mutation = useAccountMutation();

  const input = coerceAccountCreate(form);
  const problems = validateAccountCreate(input);
  const errors = checked ? problems : {};
  const set = (patch: Partial<AccountCreateInput>) => {
    setForm((current) => ({ ...current, ...patch }));
    mutation.clearFailure();
  };

  const submit = () => {
    setChecked(true);
    const firstInvalid = Object.keys(problems)[0];
    if (firstInvalid) {
      document.getElementById(`akun-baru-${firstInvalid}`)?.focus();
      return;
    }
    mutation.run(() => create({ input }), {
      onSuccess: (message) => {
        onClose();
        onDone(message);
      },
    });
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Tambah akun"
      description="Akun langsung aktif. Sampaikan email dan kata sandinya kepada pemilik akun."
      dirty={Boolean(form.name || form.email || form.password)}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel="Buat akun"
      onSubmit={submit}
    >
      <FormField id="akun-baru-name" label="Nama" required error={errors.name}>
        {(field) => (
          <input
            {...field}
            value={form.name}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            onChange={(e) => set({ name: e.target.value })}
            className={inputClasses({ invalid: Boolean(errors.name), className: "h-11" })}
          />
        )}
      </FormField>

      <FormField id="akun-baru-email" label="Email" required error={errors.email}>
        {(field) => (
          <input
            {...field}
            type="email"
            value={form.email}
            maxLength={150}
            autoComplete="off"
            onChange={(e) => set({ email: e.target.value })}
            className={inputClasses({ invalid: Boolean(errors.email), className: "h-11" })}
          />
        )}
      </FormField>

      <FormField
        id="akun-baru-password"
        label="Kata sandi awal"
        required
        error={errors.password}
        hint={errors.password ? undefined : PASSWORD_HINT}
      >
        {(field) => (
          <PasswordInput
            {...field}
            label="Kata sandi awal"
            value={form.password}
            maxLength={PASSWORD_MAX_LENGTH}
            autoComplete="new-password"
            onChange={(e) => set({ password: e.target.value })}
            invalid={Boolean(errors.password)}
          />
        )}
      </FormField>

      <FormField id="akun-baru-role" label="Peran" required error={errors.role} hint={ROLE_META[form.role].description}>
        {(field) => (
          <select
            {...field}
            value={form.role}
            onChange={(e) => set({ role: e.target.value as UserRole })}
            className={inputClasses({ className: "h-11" })}
          >
            {ACCOUNT_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_META[role].label}
              </option>
            ))}
          </select>
        )}
      </FormField>

      {form.role === "ADMIN" && (
        <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm font-medium text-warning">
          ADMIN memiliki akses penuh ke seluruh data dan akun di Kabupaten ABC.
        </p>
      )}
    </FormDialog>
  );
}
