"use client";

import { useActionState, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import Spinner from "@/components/ui/Spinner";
import TextField from "@/components/ui/TextField";
import type { WorkspaceSignInState } from "@/services/auth/workspace-actions";
import PasswordField from "./PasswordField";

type Props = {
  action: (state: WorkspaceSignInState, formData: FormData) => Promise<WorkspaceSignInState>;
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  next: string;
  notice?: string | null;
};

const INITIAL: WorkspaceSignInState = { error: null };

export default function WorkspaceLoginCard({ action, eyebrow, title, description, submitLabel, next, notice }: Props) {
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <section
      aria-labelledby="judul-masuk-area"
      className="w-full max-w-[28rem] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
    >
      <span
        aria-hidden="true"
        className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary"
      >
        <AdminIcon name="logo" className="h-5 w-5" strokeWidth={2.5} />
      </span>
      <p className="mt-4 text-xs font-medium uppercase text-primary">{eyebrow}</p>
      <h1 id="judul-masuk-area" className="mt-1 text-[28px] font-semibold leading-tight text-black">
        {title}
      </h1>
      <p className="mt-3 text-base text-ink/90">{description}</p>

      {notice && !state.error && (
        <p role="status" className="mt-6 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning">
          {notice}
        </p>
      )}

      <form action={formAction} className="mt-6 space-y-6">
        <input type="hidden" name="next" value={next} />

        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="nama@instansi.go.id"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <PasswordField value={password} onChange={setPassword} />

        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
          className="inline-flex h-[52px] w-full items-center justify-center gap-2 cursor-pointer rounded-lg bg-brand px-4 text-base font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending && <Spinner />}
          {pending ? "Memproses..." : submitLabel}
        </button>
      </form>
    </section>
  );
}
