"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
import TextField from "@/components/ui/TextField";
import PasswordField from "./PasswordField";
import { ApiError } from "@/services/api";
import { login, logout } from "@/services/auth";
import { useAuth } from "./AuthProvider";
import { PUBLIC_ROUTES, authHref, loginReason, safeWisatawanRedirect } from "@/lib/public-routes";

const WISATAWAN_ROLE = "USER";

export default function LoginCard({
  redirectTo = PUBLIC_ROUTES.home,
  justRegistered = false,
}: {
  redirectTo?: string;
  justRegistered?: boolean;
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const reason = loginReason(redirectTo);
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
      const user = await login({ email, password });
      if (user.role !== WISATAWAN_ROLE) {
        await logout().catch(() => {});
        setUser(null);
        setError("Akun ini tidak dapat masuk melalui halaman Wisatawan.");
        return;
      }
      setUser(user);
      startNavigation(() => {
        router.push(safeWisatawanRedirect(redirectTo));
        router.refresh();
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422 && Object.keys(err.details).length > 0) {
          setFieldErrors(err.details);
          setError(err.message);
        } else if (err.status === 429 && err.retryAfter) {
          setError(`${err.message} Coba lagi dalam ${err.retryAfter} detik.`);
        } else {
          setError(err.message);
        }
      } else {
        setError(err instanceof Error ? err.message : "Login gagal");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="judul-masuk"
      className="w-full max-w-[33rem] rounded-2xl bg-white p-6 shadow-xl sm:p-8"
    >
      <p className="text-xs font-medium uppercase text-primary">Akun Wisatawan</p>
      <h1 id="judul-masuk" className="mt-1 text-[28px] font-semibold leading-tight text-black text-left">
        Masuk
      </h1>
      <p className="mt-3 text-base text-ink/90">
        Selamat datang kembali. Masuk dengan akun Wisatawan Anda.
      </p>

      {reason && !justRegistered && (
        <p className="mt-4 rounded-lg bg-brand-soft px-4 py-3 text-sm font-medium text-ink">{reason}</p>
      )}

      {justRegistered && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Akun berhasil dibuat. Silakan masuk dengan email dan kata sandi Anda.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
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
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-red-600">{fieldErrors.password}</p>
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
          {busy ? "Memproses..." : "Masuk"}
        </button>

        <p className="rounded-lg bg-brand-soft px-4 py-3 text-sm text-ink/90">
          Pelaku Usaha masuk sebagai Wisatawan. Dashboard Usaha muncul setelah usaha disetujui.
        </p>
      </form>

      <div className="mt-8 flex flex-col items-center gap-2 text-sm font-medium text-primary">
        <Link
          href={authHref(PUBLIC_ROUTES.register, redirectTo)}
          className="inline-flex min-h-11 items-center px-2 hover:text-brand-hover lg:min-h-8"
        >
          Belum punya akun? Daftar
        </Link>
      </div>
    </section>
  );
}
