"use client";

import { useId, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { inputClasses } from "@/components/ui/FormField";
import PhotoTile from "@/components/pengelola/shared/PhotoTile";
import BusinessStatusBadge from "@/components/pengelola/shared/BusinessStatusBadge";
import type { BusinessDecisionPreview, BusinessSubmissionDetail } from "@/types/pengelola";
import { cn } from "@/utils/cn";
import { formatDateLong, formatDateTimeWib } from "@/utils/format";

type Decision = "APPROVED" | "REJECTED";

/**
 * Panel tinjau pengajuan usaha. Keputusan hanya PRATINJAU state UI:
 * tidak ada data/backend yang diubah pada rancangan ini.
 */
export default function ReviewDialog({
  detail,
  open,
  onClose,
}: {
  detail: BusinessSubmissionDetail;
  open: boolean;
  onClose: () => void;
}) {
  const headingId = useId();
  const descriptionId = useId();
  const reasonId = useId();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<BusinessDecisionPreview | null>(null);

  const isPending = detail.status === "PENDING";

  const handleClose = () => {
    setDecision(null);
    setReason("");
    setError("");
    setPreview(null);
    onClose();
  };

  const choose = (next: Decision) => {
    setDecision(next);
    setError("");
    setPreview(null);
  };

  const submitPreview = () => {
    if (!decision) {
      setError("Pilih Setujui atau Tolak terlebih dahulu.");
      return;
    }
    if (decision === "REJECTED" && !reason.trim()) {
      setError("Alasan penolakan wajib diisi.");
      return;
    }
    setError("");
    setPreview(
      decision === "APPROVED" ? { decision: "APPROVED" } : { decision: "REJECTED", reason: reason.trim() }
    );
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
            {detail.category} · Diajukan {formatDateLong(detail.submittedAt)}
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
          <span className="text-xs text-muted">Terkait {detail.destinationName}</span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink">{detail.description}</p>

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
            <dd className="mt-0.5 font-medium text-ink">{detail.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Alamat</dt>
            <dd className="mt-0.5 text-ink">{detail.address}</dd>
          </div>
        </dl>

        {detail.photos.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-semibold text-ink">Foto pengajuan</h3>
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {detail.photos.map((photo) => (
                <li key={photo.id}>
                  <PhotoTile
                    src={photo.url}
                    alt={photo.caption}
                    fallbackLabel={photo.caption}
                    sizes="(max-width: 640px) 30vw, 180px"
                    className="aspect-[4/3] w-full rounded-lg border border-slate-200"
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-5 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-ink">Keputusan</h3>

          {isPending ? (
            <>
              <div role="group" aria-label="Pratinjau keputusan" className="mt-2 flex flex-wrap gap-2">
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

              {decision === "REJECTED" && (
                <div className="mt-3">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label htmlFor={reasonId} className="text-sm font-medium text-ink">
                      Alasan penolakan <span className="text-danger">*</span>
                    </label>
                    <span className="text-xs text-muted">{reason.length}/500</span>
                  </div>
                  <textarea
                    id={reasonId}
                    rows={3}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setPreview(null);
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

              {preview && (
                <div role="status" className="mt-3 rounded-xl border border-primary/20 bg-primary-soft px-3 py-3 text-sm">
                  <p className="font-semibold text-primary-strong">
                    {preview.decision === "APPROVED"
                      ? "Pratinjau: pengajuan akan disetujui."
                      : "Pratinjau: pengajuan akan ditolak."}
                  </p>
                  {preview.decision === "REJECTED" && (
                    <p className="mt-1 text-xs leading-relaxed text-ink">Alasan: {preview.reason}</p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Ini hanya pratinjau tampilan. Tidak ada data pengajuan yang diubah pada rancangan ini.
                  </p>
                </div>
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
          <Button onClick={submitPreview} className="max-sm:w-full">
            {preview ? "Perbarui pratinjau" : "Simpan keputusan (pratinjau)"}
          </Button>
        )}
        <Button variant="outline" onClick={handleClose} className="max-sm:w-full">
          Tutup
        </Button>
      </footer>
    </Dialog>
  );
}
