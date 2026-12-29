"use client";

import { useId, useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { inputClasses } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import BusinessStatusBadge from "@/components/shared/BusinessStatusBadge";
import { REJECTION_REASON_MAX, validateRejectionReason } from "@/lib/admin-business-verification";
import type { BusinessDecisionInput, BusinessDecisionResult, BusinessSubmissionDetail, ReferenceOption } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateLong, formatDateTimeWib } from "@/utils/format";

type Decision = "APPROVED" | "REJECTED";

/** Panel tinjau pengajuan usaha. Keputusan langsung tersimpan dan tidak dapat diubah lagi. */
export default function ReviewDialog({
  detail,
  open,
  linkableDestinations,
  decide,
  onClose,
  onDecided,
}: {
  detail: BusinessSubmissionDetail;
  open: boolean;
  linkableDestinations: ReferenceOption[];
  decide: (request: { id: string; input: BusinessDecisionInput }) => Promise<BusinessDecisionResult>;
  onClose: () => void;
  onDecided: (message: string) => void;
}) {
  const headingId = useId();
  const descriptionId = useId();
  const reasonId = useId();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [saving, startSaving] = useTransition();

  const isPending = detail.status === "PENDING";

  const handleClose = () => {
    if (saving) return;
    setDecision(null);
    setReason("");
    setDestinationId("");
    setError("");
    onClose();
  };

  const choose = (next: Decision) => {
    setDecision(next);
    setError("");
  };

  const submit = () => {
    if (!decision) {
      setError("Pilih Setujui atau Tolak terlebih dahulu.");
      return;
    }
    const reasonProblem = decision === "REJECTED" ? validateRejectionReason(reason) : undefined;
    if (reasonProblem) {
      setError(reasonProblem);
      return;
    }
    setError("");
    startSaving(async () => {
      try {
        const result = await decide({
          id: detail.id,
          input:
            decision === "APPROVED"
              ? { decision, destinationId: destinationId || undefined }
              : { decision, reason: reason.trim() },
        });
        if (result.ok) onDecided(result.message);
        else setError(result.message);
      } catch {
        setError("Keputusan gagal disimpan. Periksa koneksi lalu coba lagi.");
      }
    });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      labelledBy={headingId}
      describedBy={descriptionId}
      className="sm:max-w-xl"
    >
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Verifikasi usaha</p>
          <h2 id={headingId} className="mt-1 text-lg font-semibold tracking-tight text-ink">
            {detail.businessName}
          </h2>
          <p id={descriptionId} className="mt-1 text-sm text-muted">
            {detail.category.name} · Diajukan {formatDateLong(detail.submittedAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup detail pengajuan"
          className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-slate-100 hover:text-ink"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <BusinessStatusBadge status={detail.status} />
          {detail.destination && <span className="text-xs text-muted">Terkait {detail.destination.name}</span>}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink">{detail.description || "Deskripsi belum diisi."}</p>

        <dl className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-surface p-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">Pemilik</dt>
            <dd className="mt-0.5 font-medium text-ink">{detail.owner.name}</dd>
            <dd className="text-xs text-muted">{detail.owner.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Tanggal pengajuan</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatDateLong(detail.submittedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Telepon</dt>
            <dd className="mt-0.5 font-medium text-ink">{detail.phone || "Belum diisi"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Alamat</dt>
            <dd className="mt-0.5 text-ink">{detail.address || "Belum diisi"}</dd>
          </div>
        </dl>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-ink">Keputusan</h3>

          {isPending ? (
            <>
              <div role="group" aria-label="Pilih keputusan" className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={decision === "APPROVED"}
                  onClick={() => choose("APPROVED")}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors",
                    decision === "APPROVED"
                      ? "border-success bg-success-soft text-success"
                      : "border-line bg-white text-ink hover:border-success/50 hover:text-success"
                  )}
                >
                  <AdminIcon name="tick" className="h-4 w-4" />
                  Setujui
                </button>
                <button
                  type="button"
                  aria-pressed={decision === "REJECTED"}
                  onClick={() => choose("REJECTED")}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors",
                    decision === "REJECTED"
                      ? "border-danger bg-danger-soft text-danger"
                      : "border-line bg-white text-ink hover:border-danger/50 hover:text-danger"
                  )}
                >
                  <AdminIcon name="close" className="h-4 w-4" />
                  Tolak
                </button>
              </div>

              {decision === "APPROVED" && (
                <Select
                  label="Tautkan ke destinasi (opsional)"
                  placeholder="Tidak ditautkan"
                  value={destinationId}
                  disabled={saving}
                  hint="Pilih bila usaha ini adalah salah satu destinasi yang Anda kelola."
                  onChange={(e) => {
                    setDestinationId(e.target.value);
                    setError("");
                  }}
                  options={linkableDestinations.map((d) => ({ value: d.id, label: d.name }))}
                  wrapperClassName="mt-3"
                />
              )}

              {decision === "REJECTED" && (
                <div className="mt-3">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label htmlFor={reasonId} className="text-sm font-medium text-ink">
                      Alasan penolakan <span className="text-danger">*</span>
                    </label>
                    <span className="text-xs text-muted">{reason.length}/{REJECTION_REASON_MAX}</span>
                  </div>
                  <textarea
                    id={reasonId}
                    rows={3}
                    maxLength={REJECTION_REASON_MAX}
                    disabled={saving}
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setError("");
                    }}
                    className={cn(inputClasses({ invalid: Boolean(error) }), "min-h-24 resize-y py-2.5 leading-relaxed")}
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="mt-2 text-sm font-medium text-danger">
                  {error}
                </p>
              )}
            </>
          ) : (
            <div className="mt-2 rounded-xl border border-slate-200 bg-surface px-3 py-3 text-sm">
              <p className="flex flex-wrap items-center gap-2">
                <span className="text-muted">Status akhir</span>
                <BusinessStatusBadge status={detail.status} />
              </p>
              {detail.decision && (
                <p className="mt-2 text-xs text-muted">Diputus {formatDateTimeWib(detail.decision.decidedAt)}</p>
              )}
              {detail.decision?.reason && (
                <p className="mt-2 text-xs leading-relaxed text-ink">Alasan: {detail.decision.reason}</p>
              )}
              <p className="mt-2 text-xs text-muted">Pengajuan yang sudah diputus bersifat hanya-baca.</p>
            </div>
          )}
        </div>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-4 py-3 sm:px-6">
        {isPending && (
          <Button type="button" onClick={submit} disabled={saving} className="max-sm:w-full">
            {saving ? "Menyimpan…" : "Simpan keputusan"}
          </Button>
        )}
        <Button type="button" variant="outline" onClick={handleClose} disabled={saving} className="max-sm:w-full">
          Tutup
        </Button>
      </footer>
    </Dialog>
  );
}
