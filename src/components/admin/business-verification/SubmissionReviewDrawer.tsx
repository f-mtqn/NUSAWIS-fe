"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Dialog } from "@/components/ui/Dialog";
import { inputClasses } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { auditHistoryHref } from "@/lib/admin-audit-log";
import {
  REJECTION_REASON_MAX,
  REJECTION_REASON_MIN,
  REJECTION_TEMPLATES,
  REVIEW_CHECKLIST,
  isChecklistComplete,
  validateRejectionReason,
} from "@/lib/admin-business-verification";
import type {
  BusinessDecisionInput,
  BusinessReviewCheckId,
  BusinessSubmissionDetail,
  BusinessSubmissionStatus,
  ReferenceOption,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import {
  BusinessIdentitySection,
  DecisionSummary,
  DestinationSection,
  OwnerSection,
} from "./ReviewDetailSections";
import { BusinessStatusBadge } from "./shared";
import type { BusinessVerificationRoutes, DecideSubmission } from "./types";

const TITLE_ID = "tinjau-pengajuan-judul";
const DANGER = "bg-danger text-white hover:bg-danger/90 active:bg-danger";

/**
 * Panel "Lihat detail" pengajuan usaha (drawer kanan ≥sm, bottom sheet di mobile).
 * - PENDING: centang keempat pemeriksaan → "Setujui" aktif (dengan konfirmasi);
 *   "Tolak" meminta alasan wajib yang dikirim kepada pemilik.
 * - Sudah diputus: hanya-baca.
 * - Menutup saat ada centang/alasan yang belum dikirim meminta konfirmasi.
 */
export default function SubmissionReviewDrawer({
  submission,
  linkableDestinations,
  open,
  routes,
  decide,
  onClose,
  onDecided,
}: {
  submission: BusinessSubmissionDetail | null;
  /** Destinasi yang masih bisa ditautkan saat menyetujui */
  linkableDestinations: ReferenceOption[];
  open: boolean;
  routes: BusinessVerificationRoutes;
  decide: DecideSubmission;
  onClose: () => void;
  onDecided: (result: { message: string; status: Exclude<BusinessSubmissionStatus, "PENDING">; submission: BusinessSubmissionDetail }) => void;
}) {
  const [guard, setGuard] = useState({ pending: false, dirty: false, confirmDiscard: false });

  const requestClose = () => {
    if (guard.pending) return;
    if (guard.confirmDiscard) setGuard((g) => ({ ...g, confirmDiscard: false }));
    else if (guard.dirty) setGuard((g) => ({ ...g, confirmDiscard: true }));
    else onClose();
  };

  return (
    <Dialog
      open={open && submission !== null}
      onClose={requestClose}
      labelledBy={TITLE_ID}
      variant="drawer"
      dismissible={!guard.pending}
      className="sm:max-w-lg"
    >
      {submission && (
        // key: state tinjau ter-reset saat pengajuan / statusnya berubah
        <ReviewBody
          key={`${submission.id}:${submission.status}`}
          submission={submission}
          linkableDestinations={linkableDestinations}
          routes={routes}
          decide={decide}
          confirmDiscard={guard.confirmDiscard}
          onGuardChange={(next) => setGuard((g) => ({ ...g, ...next }))}
          onRequestClose={requestClose}
          onDiscard={() => {
            setGuard({ pending: false, dirty: false, confirmDiscard: false });
            onClose();
          }}
          onDecided={(result) => {
            setGuard({ pending: false, dirty: false, confirmDiscard: false });
            onDecided({ ...result, submission });
          }}
        />
      )}
    </Dialog>
  );
}

type Mode = "review" | "confirmApprove" | "reject";

function ReviewBody({
  submission,
  linkableDestinations,
  routes,
  decide,
  confirmDiscard,
  onGuardChange,
  onRequestClose,
  onDiscard,
  onDecided,
}: {
  submission: BusinessSubmissionDetail;
  linkableDestinations: ReferenceOption[];
  routes: BusinessVerificationRoutes;
  decide: DecideSubmission;
  confirmDiscard: boolean;
  onGuardChange: (guard: { pending?: boolean; dirty?: boolean; confirmDiscard?: boolean }) => void;
  onRequestClose: () => void;
  onDiscard: () => void;
  onDecided: (result: { message: string; status: Exclude<BusinessSubmissionStatus, "PENDING"> }) => void;
}) {
  const router = useRouter();
  const reasonId = useId();
  const checklistHintId = useId();
  const [pending, startTransition] = useTransition();
  const [refreshing, startRefresh] = useTransition();

  const [mode, setMode] = useState<Mode>("review");
  const [checked, setChecked] = useState<Set<BusinessReviewCheckId>>(() => new Set());
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string>();
  const [destinationId, setDestinationId] = useState("");
  const [destinationError, setDestinationError] = useState<string>();
  const [failure, setFailure] = useState<{ text: string; stale?: boolean }>();

  const isPending = submission.status === "PENDING";
  const complete = isChecklistComplete(checked);
  const reasonLength = reason.trim().length;

  const update = (patch: { checked?: Set<BusinessReviewCheckId>; reason?: string }) => {
    const nextChecked = patch.checked ?? checked;
    const nextReason = patch.reason ?? reason;
    if (patch.checked) setChecked(patch.checked);
    if (patch.reason !== undefined) setReason(patch.reason);
    onGuardChange({ dirty: nextChecked.size > 0 || nextReason.trim() !== "" });
  };

  const toggleCheck = (id: BusinessReviewCheckId, on: boolean) => {
    const next = new Set(checked);
    if (on) next.add(id);
    else next.delete(id);
    update({ checked: next });
    // Pemeriksaan yang dibatalkan juga membatalkan konfirmasi persetujuan
    if (!on && mode === "confirmApprove") setMode("review");
  };

  const insertTemplate = (text: string) => {
    const base = reason.trim();
    const next = base ? `${base}${/[.!?]$/.test(base) ? "" : "."} ${text}` : text;
    update({ reason: next.slice(0, REJECTION_REASON_MAX) });
    if (reasonError) setReasonError(validateRejectionReason(next));
    document.getElementById(reasonId)?.focus();
  };

  const submit = (input: BusinessDecisionInput) => {
    setFailure(undefined);
    onGuardChange({ pending: true });
    startTransition(async () => {
      try {
        const result = await decide({ id: submission.id, input });
        if (result.ok) return onDecided({ message: result.message, status: result.status });
        if (result.reason === "validation" && result.field === "reason") setReasonError(result.message);
        else if (result.reason === "validation" && result.field === "destination") {
          setDestinationError(result.message);
          setMode("review");
        }
        else setFailure({ text: result.message, stale: result.reason === "conflict" || result.reason === "not_found" });
      } catch {
        setFailure({ text: "Tidak dapat terhubung ke server. Coba lagi." });
      } finally {
        onGuardChange({ pending: false });
      }
    });
  };

  const approve = () => submit({ decision: "APPROVED", destinationId: destinationId || undefined });

  const reject = () => {
    const error = validateRejectionReason(reason);
    setReasonError(error);
    if (error) return document.getElementById(reasonId)?.focus();
    submit({ decision: "REJECTED", reason: reason.trim() });
  };

  const { owner } = submission;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Pengajuan usaha
          </p>
          <h2 id={TITLE_ID} className="mt-1 text-xl font-semibold tracking-tight text-ink">
            {submission.businessName}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <BusinessStatusBadge status={submission.status} />
            <span>{submission.category.name}</span>
            <span aria-hidden="true">·</span>
            <span>{owner.name}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onRequestClose}
          disabled={pending}
          aria-label="Tutup panel"
          className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:opacity-50"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
        <DecisionSummary submission={submission} />
        <BusinessIdentitySection submission={submission} />
        <OwnerSection submission={submission} routes={routes} />
        <DestinationSection submission={submission} routes={routes} />

        {isPending && (
          <fieldset disabled={pending} className="space-y-2">
            <legend className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-ink">
              Pemeriksaan sebelum memutus
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                  complete ? "bg-success-soft text-success" : "bg-slate-100 text-slate-600"
                )}
              >
                {formatNumber(checked.size)}/{formatNumber(REVIEW_CHECKLIST.length)}
              </span>
            </legend>
            <p id={checklistHintId} className="text-xs text-muted">
              Centang keempat pemeriksaan untuk dapat menyetujui. Penolakan tidak memerlukan centang.
            </p>
            <ul className="space-y-2 pt-1">
              {REVIEW_CHECKLIST.map((item) => {
                const on = checked.has(item.id);
                return (
                  <li key={item.id}>
                    <Checkbox
                      checked={on}
                      onChange={(e) => toggleCheck(item.id, e.target.checked)}
                      wrapperClassName={cn(
                        "flex w-full items-start rounded-lg border px-3 py-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30",
                        on ? "border-success/30 bg-success-soft/60" : "border-slate-200 hover:bg-slate-50"
                      )}
                      className="mt-0.5"
                      label={
                        <span className="min-w-0">
                          <span className="block font-medium text-ink">{item.label}</span>
                          <span className="block text-xs text-muted">{item.hint}</span>
                        </span>
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        {isPending && mode !== "reject" && (
          <Select
            label="Tautkan ke destinasi (opsional)"
            placeholder="Tidak ditautkan"
            value={destinationId}
            disabled={pending}
            error={destinationError}
            hint="Pilih bila usaha ini adalah salah satu destinasi yang sudah terdaftar. Hanya bisa ditetapkan saat menyetujui."
            onChange={(e) => {
              setDestinationId(e.target.value);
              setDestinationError(undefined);
            }}
            options={linkableDestinations.map((d) => ({ value: d.id, label: d.name }))}
          />
        )}

        {isPending && mode === "reject" && (
          <section aria-labelledby={`${reasonId}-judul`} className="space-y-3 rounded-lg border border-danger/20 bg-danger-soft/50 p-3 sm:p-4">
            <h3 id={`${reasonId}-judul`} className="text-sm font-semibold text-danger">
              Tolak pengajuan
            </h3>
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <label htmlFor={reasonId} className="text-sm font-medium text-ink">
                  Alasan penolakan
                  <span aria-hidden="true" className="ml-0.5 text-danger">*</span>
                  <span className="sr-only"> (wajib)</span>
                </label>
                <span
                  className={cn("text-xs tabular-nums", reasonLength > REJECTION_REASON_MAX ? "text-danger" : "text-muted")}
                  aria-hidden="true"
                >
                  {formatNumber(reasonLength)}/{formatNumber(REJECTION_REASON_MAX)}
                </span>
              </div>
              <textarea
                id={reasonId}
                autoFocus
                rows={4}
                value={reason}
                maxLength={REJECTION_REASON_MAX}
                disabled={pending}
                onChange={(e) => {
                  update({ reason: e.target.value });
                  if (reasonError) setReasonError(validateRejectionReason(e.target.value));
                }}
                aria-required="true"
                aria-invalid={reasonError ? true : undefined}
                aria-describedby={`${reasonId}-petunjuk${reasonError ? ` ${reasonId}-error` : ""}`}
                placeholder="Jelaskan bagian yang perlu diperbaiki pemilik."
                className={inputClasses({ invalid: Boolean(reasonError), className: "min-h-28 resize-y py-2.5" })}
              />
              {reasonError && (
                <p id={`${reasonId}-error`} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-danger">
                  <AdminIcon name="alert" className="mt-px h-3.5 w-3.5 shrink-0" />
                  {reasonError}
                </p>
              )}
              <p id={`${reasonId}-petunjuk`} className="mt-1.5 text-xs text-muted">
                Minimal {REJECTION_REASON_MIN} karakter. Alasan dapat dibaca {owner.name} dan dicatat di Riwayat Perubahan.
              </p>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted">Sisipkan contoh alasan</p>
              <div className="flex flex-wrap gap-2">
                {REJECTION_TEMPLATES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    disabled={pending}
                    onClick={() => insertTemplate(t.text)}
                    className="inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-danger/40 hover:text-danger disabled:opacity-50 lg:min-h-8"
                  >
                    + {t.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {failure && (
        <div role="alert" className="mx-4 mb-3 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger sm:mx-6">
          <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">
            {failure.text}
            {failure.stale && (
              <>
                {" "}
                <button
                  type="button"
                  disabled={refreshing}
                  onClick={() => startRefresh(() => router.refresh())}
                  className="whitespace-nowrap underline underline-offset-2 hover:no-underline disabled:opacity-60"
                >
                  {refreshing ? "Memuat ulang…" : "Muat ulang"}
                </button>
              </>
            )}
          </p>
        </div>
      )}

      <footer
        className={cn(
          "flex flex-col-reverse gap-2 border-t border-slate-100 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:px-6",
          confirmDiscard && "bg-warning-soft",
          !confirmDiscard && mode === "confirmApprove" && "bg-success-soft"
        )}
      >
        {confirmDiscard ? (
          <>
            <p role="alert" className="text-sm font-medium text-warning sm:mr-auto">
              Buang pemeriksaan / alasan yang belum dikirim?
            </p>
            <Button type="button" variant="outline" autoFocus onClick={() => onGuardChange({ confirmDiscard: false })}>
              Lanjut meninjau
            </Button>
            <Button type="button" onClick={onDiscard} className={DANGER}>
              Buang & tutup
            </Button>
          </>
        ) : !isPending ? (
          <>
            {routes.history && (
              <Link
                href={auditHistoryHref(routes.history, "BUSINESS", submission.id)}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-medium text-primary hover:underline sm:mr-auto"
              >
                <AdminIcon name="clock" className="h-4 w-4" />
                Riwayat Perubahan
              </Link>
            )}
            <Button type="button" variant="outline" onClick={onRequestClose}>
              Tutup
            </Button>
          </>
        ) : mode === "confirmApprove" ? (
          <>
            <p role="status" className="text-sm text-success sm:mr-auto">
              <strong className="font-semibold">Setujui {submission.businessName}?</strong>{" "}
              {owner.name} akan tercatat sebagai Pelaku Usaha.
            </p>
            <Button type="button" variant="outline" autoFocus onClick={() => setMode("review")} disabled={pending}>
              Batal
            </Button>
            <Button type="button" onClick={approve} disabled={pending}>
              {pending && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
              {pending ? "Menyimpan…" : "Ya, setujui"}
            </Button>
          </>
        ) : mode === "reject" ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setMode("review");
                setReasonError(undefined);
              }}
              disabled={pending}
            >
              Kembali
            </Button>
            <Button type="button" onClick={reject} disabled={pending} className={DANGER}>
              {pending && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
              {pending ? "Mengirim…" : "Tolak pengajuan"}
            </Button>
          </>
        ) : (
          <>
            {!complete && (
              <p className="text-xs text-muted sm:mr-auto" aria-live="polite">
                Centang {formatNumber(REVIEW_CHECKLIST.length - checked.size)} pemeriksaan lagi untuk menyetujui.
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFailure(undefined);
                setMode("reject");
              }}
              className="text-danger hover:border-danger hover:text-danger"
            >
              <AdminIcon name="close" className="h-4 w-4" />
              Tolak
            </Button>
            <Button
              type="button"
              onClick={() => {
                setFailure(undefined);
                setMode("confirmApprove");
              }}
              disabled={!complete}
              aria-describedby={complete ? undefined : checklistHintId}
            >
              <AdminIcon name="tick" className="h-4 w-4" />
              Setujui
            </Button>
          </>
        )}
      </footer>
    </div>
  );
}
