"use client";

import { forwardRef } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { fieldDomId } from "@/lib/admin-destination-form";
import type { DestinationFormErrors } from "@/types/admin";
import { cn } from "@/utils/cn";
import type { SectionId } from "./types";

export const FORM_SECTIONS: { id: SectionId; title: string; owns: (key: string) => boolean }[] = [
  { id: "informasi", title: "Informasi dasar", owns: (k) => ["name", "categoryId", "description"].includes(k) },
  { id: "lokasi", title: "Lokasi", owns: (k) => ["address", "districtId"].includes(k) || k.startsWith("location.") },
  {
    id: "operasional",
    title: "Harga & operasional",
    owns: (k) => k.startsWith("price.") || k.startsWith("hours.") || ["operatingDays", "capacity", "facilityIds"].includes(k),
  },
  { id: "atribut", title: "Atribut kategori", owns: (k) => k.startsWith("attributes.") },
  { id: "foto", title: "Foto destinasi", owns: (k) => k === "photos" },
  { id: "status", title: "Status & penyimpanan", owns: (k) => k === "status" },
];

/** Fokus ke field lalu gulir ke tengah layar. */
export function focusField(key: string) {
  const el = document.getElementById(fieldDomId(key));
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
}

/**
 * Ringkasan kelengkapan per bagian (panel samping pada layar lebar).
 * Merah hanya setelah form pernah dikirim; sebelumnya netral agar tidak mengganggu.
 */
export function FormOutline({
  errors,
  submitted,
  className,
}: {
  errors: DestinationFormErrors;
  submitted: boolean;
  className?: string;
}) {
  const keys = Object.keys(errors).filter((k) => errors[k]);

  return (
    <nav aria-label="Bagian form" className={className}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Kelengkapan</p>
      <ol className="space-y-1">
        {FORM_SECTIONS.map((section, i) => {
          const count = keys.filter(section.owns).length;
          const done = count === 0;
          return (
            <li key={section.id}>
              <a
                href={`#bagian-${section.id}`}
                className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-sm text-ink transition-colors hover:bg-white hover:text-primary"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                    done ? "bg-success-soft text-success" : submitted ? "bg-danger-soft text-danger" : "bg-slate-100 text-muted"
                  )}
                >
                  {done ? <AdminIcon name="tick" className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{section.title}</span>
                <span className={cn("text-xs", done ? "text-success" : submitted ? "text-danger" : "text-muted")}>
                  {done ? "Lengkap" : `${count} isian`}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Daftar error setelah submit; tiap item memfokuskan field terkait. */
export const ErrorSummary = forwardRef<HTMLDivElement, { errors: DestinationFormErrors; orderedKeys: string[] }>(
  function ErrorSummary({ errors, orderedKeys }, ref) {
    return (
      <div
        ref={ref}
        tabIndex={-1}
        role="alert"
        aria-labelledby="ringkasan-error-judul"
        className="rounded-xl border border-danger/30 bg-danger-soft p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger/40"
      >
        <p id="ringkasan-error-judul" className="flex items-center gap-2 font-semibold text-danger">
          <AdminIcon name="alert" className="h-5 w-5" />
          {orderedKeys.length} isian perlu diperbaiki sebelum disimpan
        </p>
        <ul className="mt-2 space-y-1 pl-7 text-sm">
          {orderedKeys.map((key) => (
            <li key={key}>
              <a
                href={`#${fieldDomId(key)}`}
                onClick={(e) => {
                  e.preventDefault();
                  focusField(key);
                }}
                className="text-danger underline underline-offset-2 hover:no-underline"
              >
                {errors[key]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }
);
