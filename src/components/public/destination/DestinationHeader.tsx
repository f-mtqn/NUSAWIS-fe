"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import LoginRequiredDialog from "@/components/auth/LoginRequiredDialog";
import PublicIcon from "@/components/public/PublicIcon";
import { destinationHref, formatRating, PUBLIC_ROUTES } from "@/lib/public-routes";
import { getFavoriteSlugs, setDestinationFavorite } from "@/services/public";
import type { PublicDestinationDetail } from "@/types/public";
import { cn } from "@/utils/cn";
import { useDestinationReviews } from "./ReviewsProvider";
import { StarRatingDisplay } from "./StarRating";

/** Judul + metadata destinasi, tombol kembali, dan toggle Favorit. */
export default function DestinationHeader({ destination }: { destination: PublicDestinationDetail }) {
  const { user } = useAuth();
  const { summary } = useDestinationReviews();
  const { id, slug, name, category, district, location } = destination;

  const [savedFavorite, setFavorite] = useState(false);
  /** Akun yang status favoritnya sudah dibaca dari backend */
  const [checkedFor, setCheckedFor] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [askLogin, setAskLogin] = useState(false);
  const noticeTimer = useRef<number | null>(null);

  const wisatawanId = user?.role === "USER" ? user.id : null;
  const favorite = wisatawanId !== null && savedFavorite;
  // Dikunci sampai status sebenarnya diketahui agar klik tidak membalik status yang salah
  const busy = saving || (wisatawanId !== null && checkedFor !== wisatawanId);

  useEffect(() => {
    if (!wisatawanId) return;
    let active = true;
    void getFavoriteSlugs()
      .then((slugs) => active && setFavorite(slugs.includes(slug)))
      .catch(() => active && setNotice("Status favorit gagal dimuat."))
      .finally(() => active && setCheckedFor(wisatawanId));
    return () => {
      active = false;
    };
  }, [wisatawanId, slug]);

  // Sesuai SDD 9.1 (bagian 4 Fe-Be.pdf): sembunyikan tombol favorit untuk PENGELOLA / ADMIN
  const hideFavorite = user?.role === "PENGELOLA" || user?.role === "ADMIN";

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    []
  );

  function showNotice(text: string) {
    setNotice(text);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3000);
  }

  async function toggleFavorite() {
    if (!user) {
      setAskLogin(true);
      return;
    }
    if (busy) return;
    const next = !favorite;
    setFavorite(next);
    setSaving(true);
    try {
      const res = await setDestinationFavorite(id, next);
      setFavorite(res.is_favorite);
      showNotice(res.is_favorite ? "Ditambahkan ke favorit." : "Dihapus dari favorit.");
    } catch (err) {
      setFavorite(!next);
      showNotice(err instanceof Error ? err.message : "Gagal memperbarui favorit.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <header>
      <Link
        href={PUBLIC_ROUTES.explore}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-primary lg:min-h-9"
      >
        <PublicIcon name="arrowRight" className="h-4 w-4 rotate-180" strokeWidth={2} />
        Kembali ke hasil pencarian
      </Link>

      <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">
            {category.name} · Kecamatan {district.name}
          </p>
          <h1 className="mt-1 text-[2rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            {name}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            {summary.count > 0 ? (
              <>
                <StarRatingDisplay value={summary.average} starClassName="h-4 w-4" />
                <span className="text-sm font-semibold text-ink">{formatRating(summary.average)}</span>
                <span className="text-sm text-muted" aria-label={`${summary.count} ulasan`}>
                  · {summary.count} ulasan
                </span>
              </>
            ) : (
              <span className="text-sm text-muted">Belum ada ulasan</span>
            )}
          </div>

          <p className="mt-2.5 flex items-start gap-1.5 text-sm leading-relaxed text-muted">
            <PublicIcon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{location.shortAddress}</span>
          </p>
        </div>

        {!hideFavorite && (
          <div className="shrink-0 sm:pt-4">
            <button
              type="button"
              onClick={() => void toggleFavorite()}
              disabled={busy}
              aria-pressed={favorite}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors disabled:opacity-60",
                favorite
                  ? "border-primary bg-primary-soft text-primary-strong"
                  : "border-slate-300 bg-white text-ink hover:border-primary hover:bg-primary-soft hover:text-primary-strong"
              )}
            >
              <PublicIcon
                name="heart"
                className="h-4 w-4"
                fill={favorite ? "currentColor" : "none"}
                strokeWidth={1.9}
              />
              Favorit
            </button>
            <p role="status" aria-live="polite" className="mt-1 min-h-4 text-xs text-muted">
              {notice}
            </p>
            <LoginRequiredDialog
              open={askLogin}
              onClose={() => setAskLogin(false)}
              title="Masuk dulu untuk menyimpan favorit"
              description={`Favorit tersimpan di akun Anda. Setelah masuk, Anda kembali ke halaman ${name}.`}
              redirectTo={destinationHref(slug)}
            />
          </div>
        )}
      </div>
    </header>
  );
}
