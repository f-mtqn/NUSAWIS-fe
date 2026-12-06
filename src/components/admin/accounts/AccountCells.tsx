"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Switch } from "@/components/ui/Switch";
import { ACCOUNT_ROLES, deactivateGuard, isBusinessActor, roleChangeGuard } from "@/lib/admin-accounts";
import type { AccountListItem } from "@/types/admin";
import type { UserRole } from "@/types/auth";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

export type CellLayout = "table" | "card";

/** Handler baris yang diberikan AccountsView */
export interface AccountRowHandlers {
  activeAdminCount: number;
  /** id akun yang sedang disimpan (sakelar/peran) */
  pendingId?: string;
  onRoleChange: (account: AccountListItem, role: UserRole) => void;
  onActiveChange: (account: AccountListItem, active: boolean) => void;
  onView: (account: AccountListItem) => void;
  onAssign: (account: AccountListItem) => void;
  /** id akun yang panel detailnya sedang dimuat */
  loadingViewId?: string;
}

export function AccountIdentity({ account, layout }: { account: AccountListItem; layout: CellLayout }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className={cn("font-medium", layout === "card" && "text-base font-semibold", account.isActive ? "text-ink" : "text-muted")}>
          {account.name}
        </span>
        {account.isCurrentUser && <StatusBadge label="Akun Anda" tone="primary" />}
      </div>
      <p className="truncate text-sm text-muted" title={account.email}>
        {account.email}
      </p>
    </div>
  );
}

/** Dropdown peran. Perubahan TIDAK langsung disimpan: induk membuka dialog konfirmasi. */
export function RoleSelect({
  account,
  handlers,
  layout,
}: {
  account: AccountListItem;
  handlers: AccountRowHandlers;
  layout: CellLayout;
}) {
  // Cek terhadap peran non-ADMIN: menangkap akun sendiri & ADMIN aktif terakhir
  const selfGuard = roleChangeGuard(account, "USER", handlers.activeAdminCount);
  const locked = Boolean(selfGuard);
  const noteId = `peran-catatan-${layout}-${account.id}`;
  const selectId = `peran-${layout}-${account.id}`;

  return (
    <div className={cn("min-w-0", layout === "card" && "w-full")}>
      <label htmlFor={selectId} className="sr-only">
        Peran {account.name}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={account.role}
          disabled={locked || handlers.pendingId === account.id}
          aria-describedby={selfGuard ? noteId : undefined}
          onChange={(e) => handlers.onRoleChange(account, e.target.value as UserRole)}
          className={cn(
            "h-11 w-full appearance-none rounded-lg border border-line bg-white pl-3 pr-9 text-sm font-semibold tracking-wide text-ink transition-colors hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted lg:h-10",
            layout === "table" && "min-w-36"
          )}
        >
          {/* Urutan dropdown pada desain */}
          {[...ACCOUNT_ROLES].reverse().map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        <AdminIcon name="chevronDown" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
      {selfGuard && (
        <p id={noteId} className="mt-1 text-xs text-muted contain-inline-size">
          {selfGuard.reason === "self" ? "Peran akun sendiri tidak dapat diubah." : selfGuard.message}
        </p>
      )}
    </div>
  );
}

/** Sakelar aktif/nonaktif; menonaktifkan meminta konfirmasi (diurus induk). */
export function ActiveSwitch({
  account,
  handlers,
  layout,
}: {
  account: AccountListItem;
  handlers: AccountRowHandlers;
  layout: CellLayout;
}) {
  const guard = account.isActive ? deactivateGuard(account, handlers.activeAdminCount) : null;
  const noteId = `aktif-catatan-${layout}-${account.id}`;
  return (
    <div>
      <Switch
        checked={account.isActive}
        onCheckedChange={(next) => handlers.onActiveChange(account, next)}
        disabled={Boolean(guard)}
        pending={handlers.pendingId === account.id}
        aria-label={`Status aktif ${account.name}`}
        aria-describedby={guard ? noteId : undefined}
      >
        <span className={account.isActive ? "text-ink" : "text-muted"}>{account.isActive ? "Aktif" : "Nonaktif"}</span>
      </Switch>
      {guard && (
        <p id={noteId} className="text-xs text-muted contain-inline-size">
          {guard.message}
        </p>
      )}
    </div>
  );
}

/** Kolom "Penugasan / usaha" */
export function AssignmentSummary({ account }: { account: AccountListItem }) {
  if (account.role === "ADMIN") return <span className="text-slate-700">Seluruh Kabupaten ABC</span>;

  if (account.role === "PENGELOLA") {
    if (account.assignments.length === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 font-medium text-warning">
          <AdminIcon name="alert" className="h-4 w-4 shrink-0" />
          Belum ditugaskan
        </span>
      );
    }
    return <span className="text-slate-700">{account.assignments.map((d) => d.name).join("; ")}</span>;
  }

  const { approved, pending } = account.businesses;
  return (
    <span className="flex flex-col items-start gap-1">
      {isBusinessActor(account.role, account.businesses) ? (
        <StatusBadge label={`Pelaku Usaha · ${formatNumber(approved)} APPROVED`} tone="success" />
      ) : (
        <span className="text-muted">0 APPROVED</span>
      )}
      {pending > 0 && <span className="text-xs text-muted">{formatNumber(pending)} usaha menunggu verifikasi</span>}
    </span>
  );
}

/** Kolom "Aksi": PENGELOLA → Tugaskan Destinasi (+ Lihat akun), lainnya → Lihat akun. */
export function AccountRowActions({
  account,
  handlers,
  layout,
}: {
  account: AccountListItem;
  handlers: AccountRowHandlers;
  layout: CellLayout;
}) {
  const loading = handlers.loadingViewId === account.id;
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-md text-sm font-medium text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait disabled:opacity-60";
  const style =
    layout === "table"
      ? "-mx-1.5 min-h-10 px-1.5 hover:underline"
      : "h-11 flex-1 whitespace-nowrap border border-line bg-white px-3 hover:border-primary";

  const view = (
    <button
      type="button"
      onClick={() => handlers.onView(account)}
      disabled={loading}
      aria-label={`Lihat akun ${account.name}`}
      className={cn(base, style)}
    >
      {loading && <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />}
      Lihat akun
    </button>
  );

  if (account.role !== "PENGELOLA") return view;

  return (
    <div className={layout === "table" ? "flex flex-col items-start" : "flex w-full flex-wrap gap-2"}>
      <button
        type="button"
        onClick={() => handlers.onAssign(account)}
        aria-label={`Tugaskan destinasi untuk ${account.name}`}
        className={cn(base, style, layout === "card" && "border-primary bg-primary-soft text-primary-strong")}
      >
        Tugaskan Destinasi
      </button>
      {view}
    </div>
  );
}
