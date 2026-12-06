"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DestinationStatusBadge } from "@/components/admin/destinations/shared";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BusinessSubmissionDetail } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateLong, formatDateTimeWib, formatNumber } from "@/utils/format";
import type { BusinessVerificationRoutes } from "./types";

/*
 * Bagian-bagian presentasional panel tinjau pengajuan. Murni dari props.
 */

function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={id} className="text-sm font-semibold text-ink">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "sm:col-span-2")}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}

const inlineLink =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline lg:min-h-8";

/** Keputusan yang sudah dibuat (hanya-baca) atau keterangan menunggu. */
export function DecisionSummary({ submission }: { submission: BusinessSubmissionDetail }) {
  const { decision } = submission;

  if (!decision) {
    return (
      <div className="flex items-start gap-3 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning">
        <AdminIcon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong className="font-semibold">Menunggu keputusan.</strong> Diajukan{" "}
          <time dateTime={submission.submittedAt}>{formatDateTimeWib(submission.submittedAt)}</time>.
        </p>
      </div>
    );
  }

  const approved = decision.status === "APPROVED";
  return (
    <div
      className={cn(
        "space-y-2 rounded-lg px-4 py-3 text-sm",
        approved ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
      )}
    >
      <p className="flex items-start gap-3">
        <AdminIcon name={approved ? "tick" : "alert"} className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong className="font-semibold">{approved ? "Disetujui" : "Ditolak"}</strong> oleh {decision.decidedBy.name} ·{" "}
          <time dateTime={decision.decidedAt}>{formatDateTimeWib(decision.decidedAt)}</time>
        </span>
      </p>
      {decision.reason && (
        <figure className="ml-7 rounded-md bg-white/70 px-3 py-2 text-slate-700">
          <figcaption className="text-xs font-medium text-danger">Alasan penolakan (dikirim kepada pemilik)</figcaption>
          <blockquote className="mt-1 whitespace-pre-line">{decision.reason}</blockquote>
        </figure>
      )}
      <p className="ml-7 text-xs text-slate-600">Keputusan ini bersifat final dan tercatat di Riwayat Perubahan.</p>
    </div>
  );
}

/** Foto usaha: pratinjau besar + gambar mini yang bisa dipilih. */
export function PhotoGallery({ submission }: { submission: BusinessSubmissionDetail }) {
  const { photos } = submission;
  const [index, setIndex] = useState(0);
  const current = photos[Math.min(index, photos.length - 1)];

  return (
    <Section id="tinjau-foto" title={`Foto usaha (${formatNumber(photos.length)})`}>
      {!current ? (
        <p className="rounded-lg border border-dashed border-warning/40 bg-warning-soft px-3 py-4 text-sm text-warning">
          Pemilik belum mengunggah foto usaha.
        </p>
      ) : (
        <>
          <figure className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element -- foto mock berupa data: URI; backend nanti memakai URL CDN */}
            <img
              src={current.url}
              alt={`${current.caption} — ${submission.businessName}`}
              className="aspect-[4/3] w-full object-cover"
            />
            <figcaption className="flex items-center justify-between gap-2 bg-white px-3 py-2 text-xs text-muted">
              <span>{current.caption}</span>
              <span className="tabular-nums">
                {photos.indexOf(current) + 1} / {photos.length}
              </span>
            </figcaption>
          </figure>
          {photos.length > 1 && (
            <div role="group" aria-label="Pilih foto" className="flex gap-2">
              {photos.map((photo, i) => {
                const selected = photo.id === current.id;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-pressed={selected}
                    aria-label={`Foto ${i + 1}: ${photo.caption}`}
                    className={cn(
                      "h-14 w-[4.5rem] overflow-hidden rounded-md border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      selected ? "border-primary" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- gambar mini data: URI */}
                    <img src={photo.url} alt="" className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </Section>
  );
}

export function BusinessIdentitySection({ submission }: { submission: BusinessSubmissionDetail }) {
  return (
    <Section id="tinjau-identitas-usaha" title="Identitas & alamat usaha">
      <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label="Nama usaha">{submission.businessName}</Field>
        <Field label="Kategori">{submission.category.name}</Field>
        <Field label="Deskripsi" wide>
          {submission.description}
        </Field>
        <Field label="Alamat usaha" wide>
          <span className="flex items-start gap-1.5">
            <AdminIcon name="map" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {submission.address}
          </span>
        </Field>
        <Field label="Kontak usaha">
          <a href={`tel:${submission.phone.replace(/\D/g, "")}`} className="-my-3 inline-flex min-h-11 items-center text-primary hover:underline lg:my-0 lg:min-h-0">
            {submission.phone}
          </a>
        </Field>
        <Field label="Tanggal pengajuan">
          <time dateTime={submission.submittedAt}>{formatDateLong(submission.submittedAt)}</time>
        </Field>
      </dl>
    </Section>
  );
}

export function OwnerSection({
  submission,
  routes,
}: {
  submission: BusinessSubmissionDetail;
  routes: BusinessVerificationRoutes;
}) {
  const { owner } = submission;
  return (
    <Section
      id="tinjau-pemilik"
      title="Pemilik"
      aside={
        <Link href={`${routes.accounts}?lihat=${encodeURIComponent(owner.id)}`} className={inlineLink}>
          Lihat akun
          <AdminIcon name="arrowRight" className="h-4 w-4" />
        </Link>
      }
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary-strong"
        >
          {owner.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="font-medium text-ink">{owner.name}</p>
          <p className="truncate text-sm text-muted">{owner.email}</p>
        </div>
      </div>
      <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label="Nomor identitas">
          <span className="font-mono tracking-wide">{owner.identityNumber}</span>
        </Field>
        <Field label="Bergabung">{formatDateLong(owner.joinedAt)}</Field>
        <Field label="Status akun">
          <StatusBadge label={owner.isActive ? "Aktif" : "Nonaktif"} tone={owner.isActive ? "success" : "neutral"} />
        </Field>
        <Field label="Pelaku Usaha">
          {owner.approvedCount > 0 ? (
            <StatusBadge label={`Ya · ${formatNumber(owner.approvedCount)} APPROVED`} tone="success" />
          ) : (
            <span className="text-muted">
              Belum{submission.status === "PENDING" ? " — menjadi Pelaku Usaha bila disetujui" : ""}
            </span>
          )}
        </Field>
      </dl>
      {!owner.isActive && (
        <p className="flex items-start gap-2 rounded-lg bg-surface px-3 py-2.5 text-xs text-slate-700">
          <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          Akun pemilik sedang nonaktif. Pemilik baru dapat mengelola usahanya setelah akun diaktifkan kembali.
        </p>
      )}
    </Section>
  );
}

export function DestinationSection({
  submission,
  routes,
}: {
  submission: BusinessSubmissionDetail;
  routes: BusinessVerificationRoutes;
}) {
  const { destination } = submission;
  return (
    <Section
      id="tinjau-destinasi"
      title="Destinasi terkait"
      aside={
        <Link href={`${routes.destinations}?tinjau=${encodeURIComponent(destination.id)}`} className={inlineLink}>
          Buka destinasi
          <AdminIcon name="arrowRight" className="h-4 w-4" />
        </Link>
      }
    >
      <div className="rounded-lg border border-slate-200 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium text-ink">{destination.name}</p>
          <DestinationStatusBadge status={destination.status} />
        </div>
        <p className="mt-1 text-sm text-muted">{destination.address}</p>
      </div>
    </Section>
  );
}
