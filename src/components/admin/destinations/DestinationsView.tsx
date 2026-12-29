"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { DESTINATION_STATUS_META } from "@/components/admin/status";
import { Button, buttonClasses } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { useDialogTarget } from "@/components/ui/FormDialog";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import { auditHistoryHref } from "@/lib/admin-audit-log";
import {
  buildDestinationSearch,
  destinationFilterKey,
  hasFieldFilters,
  type DestinationPageState,
} from "@/lib/admin-destinations";
import type {
  BulkStatusUpdateInput,
  DestinationActionResult,
  DestinationFilterOptions,
  DestinationListItem,
  DestinationListQuery,
  DestinationListResult,
  DestinationStatus,
  DestinationStatusActionResult,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import BulkStatusBar from "./BulkStatusBar";
import DeleteDestinationDialog from "./DeleteDestinationDialog";
import DeletedDestinations from "./DeletedDestinations";
import DestinationCardList from "./DestinationCardList";
import DestinationDetailDrawer from "./DestinationDetailDrawer";
import DestinationFilters, { type DestinationFieldFilters } from "./DestinationFilters";
import DestinationTable from "./DestinationTable";
import StatusChangeConfirmDialog, { type StatusChangeRequest } from "./StatusChangeConfirmDialog";
import StatusLegend from "./StatusLegend";

export interface DestinationRoutes {
  /** Form tambah destinasi */
  create: string;
  /** Form ubah destinasi; id ditambahkan sebagai ?ubah=<id> */
  edit: string;
  history: string;
}

type Feedback = { tone: "success" | "error"; text: string; action?: { label: string; href: string } };

/**
 * Orkestrator halaman Kelola Destinasi (klien).
 * - Filter & paginasi disimpan di URL → server mengambil data via service layer.
 * - Pilihan baris, dialog, dan umpan balik adalah state lokal.
 * - Perubahan status lewat Server Action (`updateStatus`) yang lalu menyegarkan data.
 * Semua data datang dari props; komponen ini tidak tahu sumber datanya.
 */
export default function DestinationsView({
  result,
  deleted,
  filterOptions,
  state,
  initialDetail,
  routes,
  updateStatus,
  deleteDestination,
  restoreDestination,
}: {
  result: DestinationListResult;
  deleted: DestinationListItem[];
  filterOptions: DestinationFilterOptions;
  state: DestinationPageState;
  /** Destinasi yang dibuka lewat ?tinjau=<id> (boleh di luar halaman aktif) */
  initialDetail: DestinationListItem | null;
  routes: DestinationRoutes;
  updateStatus: (input: BulkStatusUpdateInput) => Promise<DestinationStatusActionResult>;
  deleteDestination: (input: { id: string }) => Promise<DestinationActionResult>;
  restoreDestination: (input: { id: string }) => Promise<DestinationActionResult>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const [isSaving, startSaving] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);

  const { query } = state;
  const filterKey = destinationFilterKey(query);

  /* ---------- Pilihan baris (reset saat filter berubah) ---------- */
  const [selection, setSelection] = useState<Map<string, DestinationListItem>>(() => new Map());
  const [selectionKey, setSelectionKey] = useState(filterKey);
  if (selectionKey !== filterKey) {
    setSelectionKey(filterKey);
    setSelection(new Map());
  }

  const [bulkTarget, setBulkTarget] = useState<DestinationStatus | "">("");
  // Datang dari Form Destinasi setelah simpan berhasil (?disimpan=dibuat|diubah)
  const [feedback, setFeedback] = useState<Feedback | null>(() =>
    state.saved && initialDetail
      ? {
          tone: "success",
          text: `Destinasi disimpan: ${initialDetail.name} berhasil ${state.saved === "dibuat" ? "ditambahkan" : "diperbarui"} dengan status ${DESTINATION_STATUS_META[initialDetail.status].label}.`,
          action: { label: "Ubah lagi", href: `${routes.edit}?ubah=${encodeURIComponent(initialDetail.id)}` },
        }
      : null
  );

  /* ---------- Panel detail (sinkron dengan ?tinjau=) ---------- */
  const [detail, setDetail] = useState<DestinationListItem | null>(initialDetail);
  const [detailSource, setDetailSource] = useState(initialDetail?.id);
  if (detailSource !== initialDetail?.id) {
    setDetailSource(initialDetail?.id);
    setDetail(initialDetail);
  }
  // Pakai versi terbaru dari daftar bila ada (mis. setelah status diubah)
  const detailItem = detail ? (result.items.find((i) => i.id === detail.id) ?? detail) : null;

  /* ---------- Dialog konfirmasi ---------- */
  const [request, setRequest] = useState<StatusChangeRequest | null>(null);
  const [requestError, setRequestError] = useState<string>();

  /* ---------- Navigasi ---------- */
  const searchFor = (q: DestinationListQuery, detailId?: string) =>
    buildDestinationSearch({ query: q, detailId });

  const navigate = (patch: Partial<DestinationListQuery>) => {
    setFeedback(null);
    startNavigation(() => {
      router.push(`${pathname}${searchFor({ ...query, page: 1, ...patch })}`, { scroll: false });
    });
  };

  const applyFilters = (f: DestinationFieldFilters) =>
    navigate({ search: f.search || undefined, categoryId: f.categoryId || undefined, districtId: f.districtId || undefined });

  const resetFilters = () =>
    navigate({ search: undefined, categoryId: undefined, districtId: undefined, status: "ALL" });

  const goToPage = (page: number) => {
    navigate({ page });
    const list = listRef.current;
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Perbarui URL tanpa memuat ulang data agar panel detail bisa dibagikan/di-refresh
  const replaceDetailInUrl = (id?: string) =>
    window.history.replaceState(null, "", `${pathname}${searchFor(query, id)}`);

  const openDetail = (item: DestinationListItem) => {
    setDetail(item);
    replaceDetailInUrl(item.id);
  };

  // Hapus ?disimpan= dari URL agar pemberitahuan tidak muncul lagi saat halaman dimuat ulang/dibagikan
  useEffect(() => {
    if (state.saved) window.history.replaceState(null, "", `${pathname}${searchFor(query, state.detailId)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cukup sekali per kedatangan
  }, [state.saved]);

  const closeDetail = () => {
    setDetail(null);
    replaceDetailInUrl(undefined);
  };

  /* ---------- Pilihan ---------- */
  const toggle = (item: DestinationListItem, checked: boolean) =>
    setSelection((prev) => {
      const next = new Map(prev);
      if (checked) next.set(item.id, item);
      else next.delete(item.id);
      return next;
    });

  const toggleAllOnPage = (checked: boolean) =>
    setSelection((prev) => {
      const next = new Map(prev);
      result.items.forEach((item) => (checked ? next.set(item.id, item) : next.delete(item.id)));
      return next;
    });

  const selectedIds = new Set(selection.keys());
  const selectedOnPage = result.items.filter((i) => selectedIds.has(i.id)).length;

  /* ---------- Ubah status ---------- */
  const requestChange = (next: StatusChangeRequest) => {
    setRequestError(undefined);
    setRequest(next);
  };

  const confirmChange = () => {
    if (!request) return;
    const { items, target, origin } = request;
    startSaving(async () => {
      const res = await updateStatus({ ids: items.map((i) => i.id), status: target });
      if (!res.ok) {
        setRequestError(res.message);
        return;
      }

      const label = DESTINATION_STATUS_META[target].label;
      const updated = res.updatedIds.length;
      setRequest(null);
      setFeedback({
        tone: res.failedIds.length > 0 ? "error" : "success",
        text:
          origin === "detail"
            ? `Status ${items[0].name} diubah ke ${label}.`
            : `${formatNumber(updated)} destinasi diubah ke ${label}.` +
              (res.failedIds.length ? ` ${formatNumber(res.failedIds.length)} gagal diubah dan tetap dipilih.` : ""),
      });

      if (origin === "bulk") {
        setSelection(new Map(items.filter((i) => res.failedIds.includes(i.id)).map((i) => [i.id, i])));
        if (res.failedIds.length === 0) setBulkTarget("");
      } else if (detail && res.updatedIds.includes(detail.id)) {
        // Data segar datang lewat refresh; tambal lokal bila destinasi keluar dari halaman ini
        setDetail({ ...detail, status: target });
      }
    });
  };

  /* ---------- Hapus & pulihkan ---------- */
  const deleteDialog = useDialogTarget<DestinationListItem>();
  const [deleteError, setDeleteError] = useState<string>();

  const askDelete = (item: DestinationListItem) => {
    setDeleteError(undefined);
    deleteDialog.show(item);
  };

  const confirmDelete = () => {
    const item = deleteDialog.target;
    if (!item) return;
    startSaving(async () => {
      const res = await deleteDestination({ id: item.id });
      if (!res.ok) {
        setDeleteError(res.message);
        return;
      }
      deleteDialog.hide();
      closeDetail();
      toggle(item, false);
      setFeedback({ tone: "success", text: `${item.name} dihapus. Pulihkan lewat bagian Destinasi terhapus bila perlu.` });
    });
  };

  const restore = (item: DestinationListItem) =>
    startSaving(async () => {
      const res = await restoreDestination({ id: item.id });
      if (res.ok) closeDetail();
      setFeedback(
        res.ok
          ? { tone: "success", text: `${item.name} dipulihkan dengan status ${DESTINATION_STATUS_META.DRAFT.label}.` }
          : { tone: "error", text: res.message }
      );
      listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

  /* ---------- Render ---------- */
  const isEmptyScope = result.scopeTotal === 0;
  const hasAnyFilter = hasFieldFilters(query) || query.status !== "ALL";
  const from = result.totalItems === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const to = Math.min(result.page * result.pageSize, result.totalItems);
  const busy = isNavigating || isSaving;

  return (
    <div className={cn("space-y-6", selection.size > 0 && "pb-20 lg:pb-0")}>
      <DestinationFilters
        key={filterKey}
        options={filterOptions}
        applied={{ search: query.search ?? "", categoryId: query.categoryId ?? "", districtId: query.districtId ?? "" }}
        statusCounts={result.statusCounts}
        activeStatus={query.status}
        hasActiveFilters={hasAnyFilter}
        pending={isNavigating}
        onApply={applyFilters}
        onReset={resetFilters}
        onStatusChange={(status) => navigate({ status })}
      />

      <div ref={listRef} className="scroll-mt-20">
        <SectionCard
          id="daftar-destinasi"
          title="Daftar destinasi"
          description={
            <span aria-live="polite">
              {result.totalItems > 0
                ? `Menampilkan ${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(result.totalItems)} data · Halaman ${result.page} dari ${result.totalPages}`
                : "Tidak ada data untuk ditampilkan"}
            </span>
          }
          actions={
            isNavigating && (
              <span role="status" className="inline-flex items-center gap-2 text-sm text-muted">
                <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />
                Memuat…
              </span>
            )
          }
          footer={
            result.totalPages > 1 && (
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                hrefForPage={(p) => `${pathname}${searchFor({ ...query, page: p })}`}
                onNavigate={goToPage}
                label="Halaman daftar destinasi"
              />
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
                    <Link href={feedback.action.href} className="whitespace-nowrap underline underline-offset-2 hover:no-underline">
                      {feedback.action.label}
                    </Link>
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

          {isEmptyScope ? (
            <EmptyState
              icon={<AdminIcon name="map" className="h-8 w-8" />}
              title="Belum ada destinasi"
              description="Tambahkan destinasi pertama untuk mulai mengelola data wisata Kabupaten ABC."
              action={
                <Link href={routes.create} className={buttonClasses({ size: "sm" })}>
                  <AdminIcon name="plus" className="h-4 w-4" />
                  Tambah Destinasi
                </Link>
              }
            />
          ) : result.items.length === 0 ? (
            <EmptyState
              icon={<AdminIcon name="search" className="h-8 w-8" />}
              title="Tidak ada destinasi yang cocok"
              description={
                query.search
                  ? `Tidak ditemukan hasil untuk "${query.search}". Coba kata kunci lain atau longgarkan filter.`
                  : "Coba ubah kategori, kecamatan, atau status."
              }
              action={
                <Button variant="outline" size="sm" onClick={resetFilters} disabled={isNavigating}>
                  Atur ulang filter
                </Button>
              }
            />
          ) : (
            <div aria-busy={busy}>
              <BulkStatusBar
                pageCount={result.items.length}
                selectedOnPage={selectedOnPage}
                selectedTotal={selection.size}
                target={bulkTarget}
                disabled={busy}
                onToggleAllOnPage={toggleAllOnPage}
                onClearSelection={() => setSelection(new Map())}
                onTargetChange={setBulkTarget}
                onSubmit={() =>
                  bulkTarget &&
                  requestChange({ items: [...selection.values()], target: bulkTarget, origin: "bulk" })
                }
              />

              <div className={cn("mt-4 transition-opacity", isNavigating && "pointer-events-none opacity-60")}>
                <div className="hidden md:block">
                  <DestinationTable
                    items={result.items}
                    selectedIds={selectedIds}
                    onToggle={toggle}
                    onView={openDetail}
                    disabled={busy}
                    allOnPage={selectedOnPage === result.items.length}
                    someOnPage={selectedOnPage > 0}
                    onToggleAll={toggleAllOnPage}
                  />
                </div>
                <div className="md:hidden">
                  <DestinationCardList
                    items={result.items}
                    selectedIds={selectedIds}
                    onToggle={toggle}
                    onView={openDetail}
                    disabled={busy}
                  />
                </div>
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      {deleted.length > 0 && <DeletedDestinations items={deleted} pending={busy} onRestore={restore} />}

      <StatusLegend historyHref={routes.history} />

      <DestinationDetailDrawer
        destination={detailItem}
        editHref={detailItem ? `${routes.edit}?ubah=${encodeURIComponent(detailItem.id)}` : routes.edit}
        historyHref={detailItem ? auditHistoryHref(routes.history, "DESTINATION", detailItem.id) : routes.history}
        pending={isSaving}
        onClose={closeDetail}
        onRequestStatusChange={(item, target) => requestChange({ items: [item], target, origin: "detail" })}
        onDelete={askDelete}
        onRestore={restore}
      />

      {deleteDialog.target && (
        <DeleteDestinationDialog
          key={`hapus-${deleteDialog.key}`}
          destination={deleteDialog.target}
          open={deleteDialog.open}
          pending={isSaving}
          failure={deleteError}
          onClose={deleteDialog.hide}
          onConfirm={confirmDelete}
        />
      )}

      <StatusChangeConfirmDialog
        request={request}
        pending={isSaving}
        error={requestError}
        onConfirm={confirmChange}
        onCancel={() => !isSaving && setRequest(null)}
      />
    </div>
  );
}
