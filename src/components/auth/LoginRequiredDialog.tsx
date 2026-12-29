"use client";

import Link from "next/link";
import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { PUBLIC_ROUTES, authHref } from "@/lib/public-routes";

/** Memberi tahu tamu bahwa sebuah aksi butuh akun, dengan tautan masuk yang kembali ke halaman ini. */
export default function LoginRequiredDialog({
  open,
  onClose,
  title,
  description,
  redirectTo,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  redirectTo: string;
}) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog open={open} onClose={onClose} labelledBy={titleId} describedBy={descriptionId} className="sm:max-w-md">
      <div className="p-5 sm:p-6">
        <h2 id={titleId} className="text-xl font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Nanti saja
          </Button>
          <Link
            href={authHref(PUBLIC_ROUTES.login, redirectTo)}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Masuk
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">
          Belum punya akun?{" "}
          <Link
            href={authHref(PUBLIC_ROUTES.register, redirectTo)}
            className="font-semibold text-primary hover:text-primary-strong"
          >
            Daftar
          </Link>
        </p>
      </div>
    </Dialog>
  );
}
