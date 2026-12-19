"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import TextField from "@/components/ui/TextField";
import PasswordField from "./PasswordField";
import { login } from "@/services/auth";
import { PUBLIC_ROUTES, authHref, safeWisatawanRedirect } from "@/lib/public-routes";

/** Halaman /login hanya untuk akun Wisatawan (termasuk Pelaku Usaha). */
const WISATAWAN_ROLE = "USER";

export default function LoginCard({ redirectTo = PUBLIC_ROUTES.home }: { redirectTo?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user } = await login({ email, password });
      if (user.role !== WISATAWAN_ROLE) {
        setError("Akun ini tidak dapat masuk melalui halaman Wisatawan.");
        return;
      }
      router.push(safeWisatawanRedirect(redirectTo));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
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

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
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

        <PasswordField value={password} onChange={setPassword} />

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-[52px] cursor-pointer w-full rounded-lg bg-brand px-4 text-base font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Memproses..." : "Masuk"}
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
