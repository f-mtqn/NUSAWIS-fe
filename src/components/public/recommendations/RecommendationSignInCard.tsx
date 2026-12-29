"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import PublicIcon from "@/components/public/PublicIcon";
import { outlinePillClasses } from "@/components/public/styles";
import { buttonClasses } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/States";
import { PUBLIC_ROUTES } from "@/lib/public-routes";

/** Tamu: ajakan masuk. Wisatawan yang sudah masuk: tautan ke rekomendasi personalnya. */
export default function RecommendationSignInCard() {
  const { user, loading } = useAuth();
  if (loading) return <Skeleton className="mt-6 h-44 rounded-2xl" />;
  // Rekomendasi personal hanya untuk Wisatawan (SDD 9.1)
  if (user && user.role !== "USER") return null;

  const loginHref = `${PUBLIC_ROUTES.login}?redirect=${encodeURIComponent(
    PUBLIC_ROUTES.personalRecommendations
  )}`;

  return (
    <section
      aria-labelledby="rekomendasi-masuk-title"
      className="mt-6 rounded-2xl border border-primary/20 bg-primary-soft/50 p-5 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-sm">
          <PublicIcon name="sparkle" className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <h2 id="rekomendasi-masuk-title" className="text-xl font-semibold tracking-tight text-ink">
            {user ? "Rekomendasi personal Anda" : "Masuk untuk rekomendasi personal"}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/80">
            {user
              ? "Lihat pilihan yang disusun dari favorit dan rating Anda."
              : "Gunakan akun Wisatawan untuk melihat pilihan yang lebih sesuai dengan minat Anda."}
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href={user ? PUBLIC_ROUTES.personalRecommendations : loginHref}
              className={buttonClasses({ className: "h-11 w-full rounded-xl px-5 sm:w-auto" })}
            >
              {user ? "Lihat rekomendasi personal" : "Masuk"}
            </Link>
            {!user && (
              <Link
                href={PUBLIC_ROUTES.register}
                className={outlinePillClasses("w-full sm:w-auto")}
              >
                Daftar sebagai Wisatawan
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
