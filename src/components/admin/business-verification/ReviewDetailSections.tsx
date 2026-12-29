"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import type { BusinessSubmissionDetail } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateLong, formatDateTimeWib } from "@/utils/format";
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

const EMPTY = <span className="text-warning">Belum diisi</span>;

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
          <strong className="font-semibold">{approved ? "Disetujui" : "Ditolak"}</strong> oleh {decision.decidedBy?.name ?? "akun yang sudah dihapus"} ·{" "}
          <time dateTime={decision.decidedAt}>{formatDateTimeWib(decision.decidedAt)}</time>
        </span>
      </p>
      {decision.reason && (
        <figure className="ml-7 rounded-md bg-white/70 px-3 py-2 text-slate-700">
          <figcaption className="text-xs font-medium text-danger">Alasan penolakan (dapat dibaca pemilik)</figcaption>
          <blockquote className="mt-1 whitespace-pre-line">{decision.reason}</blockquote>
        </figure>
      )}
      <p className="ml-7 text-xs text-slate-600">Keputusan ini bersifat final dan tercatat di Riwayat Perubahan.</p>
    </div>
  );
}

export function BusinessIdentitySection({ submission }: { submission: BusinessSubmissionDetail }) {
  return (
    <Section id="tinjau-identitas-usaha" title="Identitas & alamat usaha">
      <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <Field label="Nama usaha">{submission.businessName}</Field>
        <Field label="Kategori">{submission.category.name}</Field>
        <Field label="Deskripsi" wide>
          {submission.description || EMPTY}
        </Field>
        <Field label="Alamat usaha" wide>
          <span className="flex items-start gap-1.5">
            <AdminIcon name="map" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {submission.address || EMPTY}
          </span>
        </Field>
        <Field label="Kontak usaha">
          {submission.phone ? (
            <a href={`tel:${submission.phone.replace(/[^\d+]/g, "")}`} className="-my-3 inline-flex min-h-11 items-center text-primary hover:underline lg:my-0 lg:min-h-0">
              {submission.phone}
            </a>
          ) : (
            EMPTY
          )}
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
        routes.accounts && (
          <Link href={`${routes.accounts}?lihat=${encodeURIComponent(owner.id)}`} className={inlineLink}>
            Lihat akun
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )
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
      {submission.status === "PENDING" && (
        <p className="text-xs text-muted">Akun ini tercatat sebagai Pelaku Usaha setelah pengajuannya disetujui.</p>
      )}
    </Section>
  );
}

/** Destinasi yang ditautkan (opsional). Selama PENDING, tautannya dipilih di bagian keputusan. */
export function DestinationSection({
  submission,
  routes,
}: {
  submission: BusinessSubmissionDetail;
  routes: BusinessVerificationRoutes;
}) {
  const { destination } = submission;
  if (submission.status === "PENDING") return null;
  return (
    <Section
      id="tinjau-destinasi"
      title="Destinasi terkait"
      aside={
        destination &&
        routes.destinations && (
          <Link href={`${routes.destinations}?tinjau=${encodeURIComponent(destination.id)}`} className={inlineLink}>
            Buka destinasi
            <AdminIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        )
      }
    >
      <p className={cn("rounded-lg border border-slate-200 p-3 text-sm", destination ? "font-medium text-ink" : "text-muted")}>
        {destination?.name ?? "Tidak ditautkan ke destinasi."}
      </p>
    </Section>
  );
}
