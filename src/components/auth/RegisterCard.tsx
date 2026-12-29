"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
import TextField from "@/components/ui/TextField";
import PasswordField from "./PasswordField";
import { ApiError } from "@/services/api";
import { register } from "@/services/auth";
import { PUBLIC_ROUTES, authHref } from "@/lib/public-routes";

export default function RegisterCard({ redirectTo = PUBLIC_ROUTES.home }: { redirectTo?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const busy = loading || navigating;
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});
    try {
      await register({ name, email, password });
      const loginHref = authHref(PUBLIC_ROUTES.login, redirectTo);
      startNavigation(() => router.push(`${loginHref}${loginHref.includes("?") ? "&" : "?"}registered=1`));
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422 && Object.keys(err.details).length > 0) {
          setFieldErrors(err.details);
          setError(err.message);
        } else {
          setError(err.message);
        }
      } else {
        setError(err instanceof Error ? err.message : "Pendaftaran gagal");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="judul-daftar"
      className="w-full max-w-[33rem] rounded-2xl bg-white p-6 shadow-xl sm:p-8"
    >
      <p className="text-xs font-medium uppercase text-primary">Akun Wisatawan</p>
      <h1 id="judul-daftar" className="mt-1 text-[28px] font-semibold leading-tight text-black text-left">
        Daftar
      </h1>
      <p className="mt-3 text-base text-ink/90">
        Buat akun Wisatawan untuk mulai menjelajahi wisata Nusantara.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <TextField
            label="Nama Lengkap"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Nama lengkap Anda"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@contoh.id"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <PasswordField value={password} onChange={setPassword} />
          <p className="mt-1.5 text-xs text-muted">
            Minimal 8 karakter, wajib ada huruf kecil, huruf besar, angka, dan simbol.
          </p>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          aria-busy={busy || undefined}
          className="inline-flex h-[52px] cursor-pointer w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 text-base font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {busy && <Spinner />}
          {busy ? "Mendaftarkan..." : "Buat Akun"}
        </button>
      </form>

      <div className="mt-8 flex flex-col items-center gap-2 text-sm font-medium text-primary">
        <Link
          href={authHref(PUBLIC_ROUTES.login, redirectTo)}
          className="inline-flex min-h-11 items-center px-2 hover:text-brand-hover lg:min-h-8"
        >
          Sudah punya akun? Masuk
        </Link>
      </div>
    </section>
  );
}
