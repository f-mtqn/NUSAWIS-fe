"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import {
  NAME_MAX_LENGTH,
  PASSWORD_HINT,
  PASSWORD_MAX_LENGTH,
  validateAccountName,
  validateNewPassword,
} from "@/lib/account";
import { changePassword, updateMe } from "@/services/auth/profile";
import { apiErrorMessage } from "@/services/backend";
import type { ChangePasswordPayload, UserOut } from "@/types/auth";

const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };

export default function AccountSettings({
  user,
  roleLabel,
  loginHref,
  changePasswordAction,
}: {
  user: Pick<UserOut, "name" | "email">;
  roleLabel: string;
  loginHref: string;
  changePasswordAction?: (payload: ChangePasswordPayload) => Promise<{ error: string | null }>;
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [savedName, setSavedName] = useState(user.name);
  const [nameError, setNameError] = useState<string>();
  const [nameSaved, setNameSaved] = useState(false);
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [passwordErrors, setPasswordErrors] = useState<Partial<typeof EMPTY_PASSWORDS & { form: string }>>({});
  const [saving, setSaving] = useState<"name" | "password" | null>(null);
  const [leaving, startLeaving] = useTransition();
  const pending = leaving ? "password" : saving;

  const submitName = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validateAccountName(name);
    setNameError(problem);
    setNameSaved(false);
    if (problem) return;

    setSaving("name");
    try {
      const updated = await updateMe({ name: name.trim() });
      setUser(updated);
      setName(updated.name);
      setSavedName(updated.name);
      setNameSaved(true);
      router.refresh();
    } catch (error) {
      setNameError(apiErrorMessage(error, "Nama gagal disimpan. Periksa koneksi lalu coba lagi."));
    } finally {
      setSaving(null);
    }
  };

  const submitPassword = async (event: FormEvent) => {
    event.preventDefault();
    const errors = {
      current: passwords.current ? undefined : "Isi kata sandi saat ini.",
      next: validateNewPassword(passwords.next),
      confirm: passwords.confirm === passwords.next ? undefined : "Konfirmasi tidak sama dengan kata sandi baru.",
    };
    setPasswordErrors(errors);
    if (errors.current || errors.next || errors.confirm) return;

    setSaving("password");
    try {
      const payload = { current_password: passwords.current, new_password: passwords.next };
      if (changePasswordAction) {
        const { error } = await changePasswordAction(payload);
        if (error) {
          setPasswordErrors({ form: error });
          return;
        }
      } else {
        await changePassword(payload);
      }
      setUser(null);
      startLeaving(() => {
        router.push(loginHref);
        router.refresh();
      });
    } catch (error) {
      setPasswordErrors({ form: apiErrorMessage(error, "Kata sandi gagal diganti. Periksa koneksi lalu coba lagi.") });
    } finally {
      setSaving(null);
    }
  };

  const passwordField = (key: keyof typeof EMPTY_PASSWORDS, label: string, autoComplete: string, hint?: string) => (
    <FormField id={`akun-sandi-${key}`} label={label} required hint={hint} error={passwordErrors[key]}>
      {(a11y) => (
        <PasswordInput
          {...a11y}
          label={label}
          autoComplete={autoComplete}
          maxLength={PASSWORD_MAX_LENGTH}
          value={passwords[key]}
          onChange={(event) => {
            const { value } = event.target;
            setPasswords((current) => ({ ...current, [key]: value }));
            setPasswordErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
          }}
          invalid={Boolean(passwordErrors[key])}
        />
      )}
    </FormField>
  );

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <Section title="Informasi akun">
        <dl className="space-y-1.5 text-sm">
          <Row label="Email" value={user.email} />
          <Row label="Peran" value={roleLabel} />
        </dl>
        <form onSubmit={submitName} noValidate className="mt-5 space-y-4">
          <FormField id="akun-nama" label="Nama" required error={nameError}>
            {(a11y) => (
              <input
                {...a11y}
                autoComplete="name"
                maxLength={NAME_MAX_LENGTH}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(undefined);
                  setNameSaved(false);
                }}
                className={inputClasses({ invalid: Boolean(nameError), className: "h-11" })}
              />
            )}
          </FormField>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" loading={pending === "name"} disabled={pending !== null || name.trim() === savedName}>
              {pending === "name" ? "Menyimpan…" : "Simpan nama"}
            </Button>
            <p role="status" className="text-sm font-medium text-success empty:hidden">
              {nameSaved && "Nama tersimpan."}
            </p>
          </div>
        </form>
      </Section>

      <Section title="Ganti kata sandi">
        <p className="text-sm text-muted">Semua sesi di perangkat lain ikut berakhir dan Anda diminta masuk lagi.</p>
        <form onSubmit={submitPassword} noValidate className="mt-4 space-y-4">
          {passwordField("current", "Kata sandi saat ini", "current-password")}
          {passwordField("next", "Kata sandi baru", "new-password", PASSWORD_HINT)}
          {passwordField("confirm", "Ulangi kata sandi baru", "new-password")}
          {passwordErrors.form && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
              {passwordErrors.form}
            </p>
          )}
          <Button type="submit" variant="outline" loading={pending === "password"} disabled={pending !== null}>
            {pending === "password" ? "Memproses…" : "Ganti kata sandi"}
          </Button>
        </form>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="rounded-2xl p-4 sm:p-6">
      <h2 className="mb-3 text-lg font-semibold tracking-tight text-ink">{title}</h2>
      {children}
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-muted">{label}:</dt>
      <dd className="min-w-0 break-words text-ink">{value}</dd>
    </div>
  );
}
