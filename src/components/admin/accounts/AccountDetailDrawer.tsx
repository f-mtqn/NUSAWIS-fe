"use client";

import Link from "next/link";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { ROLE_META, isBusinessActor } from "@/lib/admin-accounts";
import type { AccountDetail, BusinessSubmissionStatus } from "@/types/admin";
import { formatDateLong, formatDateTimeWib, formatNumber } from "@/utils/format";
import type { AccountRoutes } from "./types";

const TITLE_ID = "detail-akun-judul";

const BUSINESS_TONE: Record<BusinessSubmissionStatus, BadgeTone> = {
  APPROVED: "success",
  PENDING: "warning",
  REJECTED: "danger",
};

/** Panel "Lihat akun": ringkasan akun, penugasan (PENGELOLA), atau usaha (USER). */
export default function AccountDetailDrawer({
  account,
  open,
  routes,
  onClose,
  onAssign,
}: {
  account: AccountDetail | null;
  open: boolean;
  routes: AccountRoutes;
  onClose: () => void;
  onAssign: (account: AccountDetail) => void;
}) {
  return (
    <Dialog open={open && account !== null} onClose={onClose} labelledBy={TITLE_ID} variant="drawer">
      {account && (
        <>
          <header className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
            <span
              aria-hidden="true"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft text-base font-semibold text-primary-strong"
            >
              {account.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={TITLE_ID} className="text-lg font-semibold tracking-tight text-ink">
                {account.name}
              </h2>
              <p className="truncate text-sm text-muted">{account.email}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="-m-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
            >
              <AdminIcon name="close" className="h-5 w-5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
              <dt className="text-muted">Peran</dt>
              <dd className="flex flex-wrap items-center gap-2">
                <StatusBadge label={ROLE_META[account.role].label} tone={ROLE_META[account.role].tone} />
                {isBusinessActor(account.role, account.businesses) && <StatusBadge label="Pelaku Usaha" tone="success" />}
                {account.isCurrentUser && <StatusBadge label="Akun Anda" tone="primary" />}
              </dd>
              <dt className="text-muted">Status</dt>
              <dd>
                <StatusBadge label={account.isActive ? "Aktif" : "Nonaktif"} tone={account.isActive ? "success" : "neutral"} />
              </dd>
              <dt className="text-muted">Bergabung</dt>
              <dd className="text-ink">{formatDateLong(account.createdAt)}</dd>
              <dt className="text-muted">Terakhir aktif</dt>
              <dd className="text-ink">{account.lastActiveAt ? formatDateTimeWib(account.lastActiveAt) : "Belum pernah masuk"}</dd>
            </dl>

            <p className="rounded-lg bg-surface px-3 py-2.5 text-sm text-muted">{ROLE_META[account.role].description}</p>

            {account.role === "ADMIN" && (
              <section aria-labelledby="detail-cakupan">
                <h3 id="detail-cakupan" className="text-sm font-semibold text-ink">
                  Cakupan
                </h3>
                <p className="mt-1 text-sm text-slate-700">Seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
              </section>
            )}

            {account.role === "PENGELOLA" && (
              <section aria-labelledby="detail-penugasan" className="space-y-3">
                <h3 id="detail-penugasan" className="text-sm font-semibold text-ink">
                  Destinasi yang ditugaskan ({formatNumber(account.assignments.length)})
                </h3>
                {account.assignments.length === 0 ? (
                  <p className="text-sm text-warning">Belum ada destinasi yang ditugaskan.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {account.assignments.map((d) => (
                      <li key={d.id}>
                        <Link
                          href={`${routes.destinations}?tinjau=${encodeURIComponent(d.id)}`}
                          className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm text-ink hover:bg-slate-50 hover:text-primary"
                        >
                          {d.name}
                          <AdminIcon name="arrowRight" className="h-4 w-4 shrink-0 text-muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Button type="button" variant="secondary" onClick={() => onAssign(account)} className="w-full sm:w-auto">
                  Tugaskan Destinasi
                </Button>
              </section>
            )}

            {account.role === "USER" && (
              <section aria-labelledby="detail-usaha" className="space-y-3">
                <h3 id="detail-usaha" className="text-sm font-semibold text-ink">
                  Usaha ({formatNumber(account.businessList.length)})
                </h3>
                <p className="text-xs text-muted">
                  Pelaku Usaha bukan peran baru: akun tetap USER dan disebut Pelaku Usaha bila memiliki sedikitnya satu
                  usaha APPROVED.
                </p>
                {account.businessList.length === 0 ? (
                  <p className="text-sm text-muted">Belum pernah mengajukan usaha.</p>
                ) : (
                  <ul className="space-y-2">
                    {account.businessList.map((b) => (
                      <li key={b.id} className="rounded-lg border border-slate-200 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-medium text-ink">{b.name}</span>
                          <StatusBadge label={b.status} tone={BUSINESS_TONE[b.status]} />
                        </div>
                        <p className="mt-0.5 text-xs text-muted">
                          {b.destinationName} · diajukan {formatDateLong(b.submittedAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                {account.businessList.length > 0 && (
                  <Link
                    href={`${routes.businessVerification}?pemilik=${encodeURIComponent(account.id)}`}
                    className={buttonClasses({ variant: "outline", className: "w-full sm:w-auto" })}
                  >
                    Buka di Verifikasi Usaha
                  </Link>
                )}
              </section>
            )}
          </div>

          <footer className="flex justify-end border-t border-slate-100 px-4 py-3 sm:px-6">
            <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto">
              Tutup
            </Button>
          </footer>
        </>
      )}
    </Dialog>
  );
}
