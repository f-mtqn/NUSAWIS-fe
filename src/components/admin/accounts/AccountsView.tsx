"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { useDialogTarget } from "@/components/ui/FormDialog";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import {
  buildAccountSearch,
  deactivateGuard,
  isBusinessActor,
  roleChangeGuard,
  type AccountPageState,
} from "@/lib/admin-accounts";
import type {
  AccountDetail,
  AccountListItem,
  AccountListQuery,
  AccountListResult,
  AssignableDestination,
  AssignmentOverview,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import { DeactivateDialog, RoleChangeDialog } from "./AccountConfirmDialogs";
import type { AccountRowHandlers } from "./AccountCells";
import AccountDetailDrawer from "./AccountDetailDrawer";
import AccountFilters, { type AccountFilterValues } from "./AccountFilters";
import AccountList from "./AccountList";
import AssignDestinationsDialog from "./AssignDestinationsDialog";
import AssignmentRelations from "./AssignmentRelations";
import CreateAccountDialog from "./CreateAccountDialog";
import type { AccountActions, AccountFeedback, AccountRoutes } from "./types";
import { useAccountMutation } from "./useAccountMutation";

/**
 * Orkestrator halaman Kelola Akun & Peran (klien).
 * - Filter & halaman di URL → server mengambil data lewat service layer.
 * - ?lihat=<id> memuat detail akun dari server; ?tugaskan=<id> membuka panel penugasan.
 * - Perubahan peran & penonaktifan lewat dialog konfirmasi; mengaktifkan kembali
 *   langsung disimpan dengan opsi "Urungkan".
 */
export default function AccountsView({
  result,
  state,
  overview,
  assignable,
  initialDetail,
  initialAssign,
  actions,
  routes,
}: {
  result: AccountListResult;
  state: AccountPageState;
  overview: AssignmentOverview;
  assignable: AssignableDestination[];
  initialDetail: AccountDetail | null;
  initialAssign: AccountListItem | null;
  actions: AccountActions;
  routes: AccountRoutes;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const { query } = state;
  const [feedback, setFeedback] = useState<AccountFeedback | null>(null);

  const latest = <T extends AccountListItem>(account: T): T => ({
    ...account,
    ...(result.items.find((i) => i.id === account.id) ?? {}),
  });

  /* ---------- URL ---------- */
  const searchFor = (q: AccountListQuery, panel: { viewId?: string; assignId?: string } = {}) =>
    buildAccountSearch({ query: q, ...panel });

  const navigate = (patch: Partial<AccountListQuery>) => {
    setFeedback(null);
    startNavigation(() => router.push(`${pathname}${searchFor({ ...query, page: 1, ...patch })}`, { scroll: false }));
  };

  // Perbarui URL tanpa memuat ulang data (panel dapat dibagikan / di-refresh)
  const replacePanelInUrl = (panel: { viewId?: string; assignId?: string }) =>
    window.history.replaceState(null, "", `${pathname}${searchFor(query, panel)}`);

  const applyFilters = (f: AccountFilterValues) =>
    navigate({ search: f.search || undefined, role: f.role || undefined, status: f.status || undefined });

  /* ---------- Panel detail (Lihat akun) ---------- */
  const [closedDetailId, setClosedDetailId] = useState<string>();
  const [loadingViewId, setLoadingViewId] = useState<string>();
  const detailOpen = initialDetail !== null && initialDetail.id !== closedDetailId;

  const openDetail = (account: AccountListItem) => {
    setClosedDetailId(undefined);
    if (initialDetail?.id === account.id) return replacePanelInUrl({ viewId: account.id });
    setLoadingViewId(account.id);
    startNavigation(() => router.push(`${pathname}${searchFor(query, { viewId: account.id })}`, { scroll: false }));
  };

  const closeDetail = () => {
    setClosedDetailId(initialDetail?.id);
    replacePanelInUrl({});
  };

  /* ---------- Dialog ---------- */
  const createDialog = useDialogTarget<true>();
  const roleDialog = useDialogTarget<{ account: AccountListItem; role: UserRole }>();
  const deactivateDialog = useDialogTarget<AccountListItem>();
  const assignDialog = useDialogTarget<AccountListItem>(initialAssign);

  const openAssign = (account: AccountListItem) => {
    if (detailOpen) setClosedDetailId(initialDetail?.id);
    assignDialog.show(latest(account));
    replacePanelInUrl({ assignId: account.id });
  };

  const closeAssign = () => {
    assignDialog.hide();
    replacePanelInUrl({});
  };

  /* ---------- Peran & status ---------- */
  const statusMutation = useAccountMutation();
  const [pendingId, setPendingId] = useState<string>();

  const success = (text: string, action?: AccountFeedback["action"]) => setFeedback({ tone: "success", text, action });
  const failure = (text: string) => setFeedback({ tone: "error", text });

  const setActive = (account: AccountListItem, isActive: boolean, onSuccess: (message: string) => void) => {
    setPendingId(account.id);
    statusMutation.run(() => actions.changeStatus({ id: account.id, isActive }), { onSuccess, onFailure: failure });
  };

  const reactivate = (account: AccountListItem) =>
    setActive(account, true, (message) =>
      success(message, {
        label: "Urungkan",
        onClick: () =>
          setActive({ ...account, isActive: true }, false, () =>
            success(`Pengaktifan ${account.name} dibatalkan; akun kembali nonaktif.`)
          ),
      })
    );

  const handlers: AccountRowHandlers = {
    activeAdminCount: result.activeAdminCount,
    pendingId: statusMutation.pending ? pendingId : undefined,
    loadingViewId: isNavigating ? loadingViewId : undefined,
    onRoleChange: (account, role) => {
      if (role === account.role) return;
      const guard = roleChangeGuard(account, role, result.activeAdminCount);
      if (guard) return failure(guard.message);
      roleDialog.show({ account, role });
    },
    onActiveChange: (account, active) => {
      if (active) return reactivate(account);
      const guard = deactivateGuard(account, result.activeAdminCount);
      if (guard) return failure(guard.message);
      deactivateDialog.show(account);
    },
    onView: openDetail,
    onAssign: openAssign,
  };

  /* ---------- Tampilan ---------- */
  const example = result.items.find((a) => isBusinessActor(a.role, a.businesses));
  const from = result.totalItems ? (result.page - 1) * result.pageSize + 1 : 0;
  const to = Math.min(result.page * result.pageSize, result.totalItems);
  const filterKey = [query.search ?? "", query.role ?? "", query.status ?? ""].join("|");
  const resetFilters = () => navigate({ search: undefined, role: undefined, status: undefined });

  return (
    <div className="space-y-6">
      <AccountFilters
        key={filterKey}
        applied={{ search: query.search ?? "", role: query.role ?? "", status: query.status ?? "" }}
        pending={isNavigating}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-primary-muted bg-primary-soft px-4 py-3 text-sm text-ink">
        <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          <strong className="font-semibold">Pelaku Usaha bukan peran baru.</strong> Pelaku Usaha adalah USER dengan sedikitnya
          satu usaha APPROVED.
          {example && (
            <>
              {" "}
              <button
                type="button"
                onClick={() => openDetail(example)}
                className="font-medium text-primary underline underline-offset-2 hover:no-underline"
              >
                {example.name}
              </button>{" "}
              tetap berperan USER.
            </>
          )}
        </p>
      </div>

      <SectionCard
        id="daftar-akun"
        title="Daftar akun"
        description="Peran dapat diubah melalui dropdown. Sakelar aktif/nonaktif berlaku pada akses akun."
        actions={
          <Button type="button" onClick={() => createDialog.show(true)}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Tambah akun
          </Button>
        }
        footer={
          result.totalItems > 0 && (
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                Menampilkan {formatNumber(from)}–{formatNumber(to)} dari {formatNumber(result.totalItems)} data · Halaman{" "}
                {formatNumber(result.page)} dari {formatNumber(result.totalPages)}
              </p>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                hrefForPage={(p) => `${pathname}${searchFor({ ...query, page: p })}`}
                onNavigate={(p) => {
                  navigate({ page: p });
                  document.getElementById("daftar-akun-judul")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                label="Halaman daftar akun"
                showWhenSingle
              />
            </div>
          )
        }
      >
        {feedback && (
          <div
            role={feedback.tone === "error" ? "alert" : "status"}
            className={cn(
              "mb-4 flex items-start gap-3 rounded-lg px-4 py-3 text-sm",
              feedback.tone === "success" ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
            )}
          >
            <AdminIcon name={feedback.tone === "success" ? "tick" : "alert"} className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 font-medium">
              {feedback.text}
              {feedback.action && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={feedback.action.onClick}
                    disabled={statusMutation.pending}
                    className="whitespace-nowrap underline underline-offset-2 hover:no-underline disabled:opacity-60"
                  >
                    {feedback.action.label}
                  </button>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup pemberitahuan"
              className="-m-2 inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-black/5"
            >
              <AdminIcon name="close" className="h-4 w-4" />
            </button>
          </div>
        )}

        <div aria-busy={isNavigating} className={cn("transition-opacity", isNavigating && "opacity-60")}>
          {result.scopeTotal === 0 ? (
            <EmptyState
              icon={<AdminIcon name="users" className="h-8 w-8" />}
              title="Belum ada akun"
              description="Akun akan muncul di sini setelah pengguna mendaftar ke NUSAWIS."
            />
          ) : result.totalItems === 0 ? (
            <EmptyState
              icon={<AdminIcon name="search" className="h-8 w-8" />}
              title="Tidak ada akun yang cocok"
              description="Ubah kata kunci atau atur ulang filter peran dan status."
              action={
                <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                  Atur ulang filter
                </Button>
              }
            />
          ) : (
            <AccountList items={result.items} handlers={handlers} />
          )}
        </div>
      </SectionCard>

      <AssignmentRelations overview={overview} />

      {createDialog.target && (
        <CreateAccountDialog
          key={`tambah-${createDialog.key}`}
          open={createDialog.open}
          onClose={createDialog.hide}
          onDone={success}
          create={actions.create}
        />
      )}

      {roleDialog.target && (
        <RoleChangeDialog
          key={`peran-${roleDialog.key}`}
          account={roleDialog.target.account}
          role={roleDialog.target.role}
          open={roleDialog.open}
          onClose={roleDialog.hide}
          changeRole={actions.changeRole}
          onDone={(message) => {
            const { account, role } = roleDialog.target!;
            const becameManager = role === "PENGELOLA" && account.role !== "PENGELOLA";
            success(
              message,
              becameManager
                ? { label: "Tugaskan sekarang", onClick: () => openAssign({ ...account, role, assignments: [] }) }
                : undefined
            );
          }}
        />
      )}

      {deactivateDialog.target && (
        <DeactivateDialog
          key={`nonaktif-${deactivateDialog.key}`}
          account={deactivateDialog.target}
          open={deactivateDialog.open}
          onClose={deactivateDialog.hide}
          changeStatus={actions.changeStatus}
          onDone={success}
        />
      )}

      {assignDialog.target && (
        <AssignDestinationsDialog
          key={`tugas-${assignDialog.key}`}
          account={assignDialog.target}
          destinations={assignable}
          open={assignDialog.open}
          onClose={closeAssign}
          saveAssignments={actions.saveAssignments}
          onDone={success}
        />
      )}

      <AccountDetailDrawer
        account={initialDetail}
        open={detailOpen}
        routes={routes}
        onClose={closeDetail}
        onAssign={openAssign}
      />
    </div>
  );
}
