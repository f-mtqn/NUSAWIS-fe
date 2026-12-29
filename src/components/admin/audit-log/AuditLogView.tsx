"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import { DEFAULT_AUDIT_RANGE, buildAuditSearch, hasAuditFilters, type AuditPageState } from "@/lib/admin-audit-log";
import type { AuditActorSuggestion, AuditLogDetail, AuditLogListItem, AuditLogListResult, AuditLogQuery } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber, formatRangeLong } from "@/utils/format";
import AuditLogCardList from "./AuditLogCardList";
import AuditLogDetailDrawer from "./AuditLogDetailDrawer";
import AuditLogFilters, { type AuditFilterKey, type AuditFilterValues } from "./AuditLogFilters";
import AuditLogTable from "./AuditLogTable";
import { AuditHelperNote, ReadOnlyNotice, targetLabel } from "./shared";
import type { AuditFeedback, AuditLogRoutes } from "./types";

const LIST_HEADING_ID = "catatan-aktivitas-judul";

/**
 * Orkestrator halaman Riwayat Perubahan (klien). HANYA-BACA.
 * - Filter & halaman tersimpan di URL → server mengambil data lewat service layer.
 * - ?log=<id> memuat rincian dari server dan membuka panel, meski catatannya
 *   di luar halaman/filter aktif (tautan bisa dibagikan).
 * - Tidak ada Server Action: halaman ini tidak pernah mengubah data.
 */
export default function AuditLogView({
  result,
  actors,
  state,
  initialDetail,
  routes,
}: {
  result: AuditLogListResult;
  actors: AuditActorSuggestion[];
  state: AuditPageState;
  initialDetail: AuditLogDetail | null;
  routes: AuditLogRoutes;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const { query } = state;

  /* ---------- Umpan balik (?log= tidak ditemukan, rentang di URL tidak valid) ---------- */
  const feedbackFor = (logId?: string, rangeInvalid?: boolean): AuditFeedback | null =>
    logId && !initialDetail
      ? { tone: "error", text: `Catatan "${logId}" tidak ditemukan. Periksa kembali tautannya.` }
      : rangeInvalid
        ? { tone: "warning", text: "Rentang waktu pada tautan tidak valid. Menampilkan 7 hari terakhir." }
        : null;
  const sourceKey = `${state.logId ?? ""}|${state.rangeInvalid ? 1 : 0}`;
  const [feedback, setFeedback] = useState(() => feedbackFor(state.logId, state.rangeInvalid));
  const [feedbackSource, setFeedbackSource] = useState(sourceKey);
  if (feedbackSource !== sourceKey) {
    setFeedbackSource(sourceKey);
    setFeedback(feedbackFor(state.logId, state.rangeInvalid));
  }

  /* ---------- URL ---------- */
  const searchFor = (q: AuditLogQuery, logId?: string) => buildAuditSearch({ query: q, logId });

  const navigate = (patch: Partial<AuditLogQuery>) => {
    setFeedback(null);
    startNavigation(() => router.push(`${pathname}${searchFor({ ...query, page: 1, ...patch })}`, { scroll: false }));
  };

  const applyFilters = (values: AuditFilterValues) =>
    navigate({ range: values.range, entity: values.entity, action: values.action, actor: values.actor || undefined });

  const resetFilters = () =>
    navigate({ range: DEFAULT_AUDIT_RANGE, entity: "ALL", action: "ALL", actor: undefined, targetId: undefined });

  const clearFilter = (key: AuditFilterKey) =>
    navigate(
      {
        range: { range: DEFAULT_AUDIT_RANGE },
        entity: { entity: "ALL" as const },
        action: { action: "ALL" as const },
        actor: { actor: undefined },
        target: { targetId: undefined },
      }[key]
    );

  const goToPage = (page: number) => {
    navigate({ page });
    const heading = document.getElementById(LIST_HEADING_ID);
    if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Perbarui URL tanpa memuat ulang data (panel dapat dibagikan / di-refresh)
  const replaceLogInUrl = (logId?: string) => window.history.replaceState(null, "", `${pathname}${searchFor(query, logId)}`);

  /* ---------- Panel rincian (sinkron dengan ?log=) ---------- */
  const [closedLogId, setClosedLogId] = useState<string>();
  const [loadingLogId, setLoadingLogId] = useState<string>();
  const drawerOpen = initialDetail !== null && initialDetail.id !== closedLogId;

  const openLog = (item: AuditLogListItem) => {
    setClosedLogId(undefined);
    if (initialDetail?.id === item.id) return replaceLogInUrl(item.id);
    setLoadingLogId(item.id);
    startNavigation(() => router.push(`${pathname}${searchFor(query, item.id)}`, { scroll: false }));
  };

  const closeLog = () => {
    setClosedLogId(initialDetail?.id);
    replaceLogInUrl(undefined);
  };

  /* ---------- Tampilan ---------- */
  const filtered = hasAuditFilters(query);
  const from = result.totalItems ? (result.page - 1) * result.pageSize + 1 : 0;
  const to = Math.min(result.page * result.pageSize, result.totalItems);
  const summary =
    result.totalItems > 0
      ? `Menampilkan ${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(result.totalItems)} data · Halaman ${formatNumber(result.page)} dari ${formatNumber(result.totalPages)}`
      : "Tidak ada catatan untuk ditampilkan";
  const rangeText =
    result.range.from === result.range.to
      ? formatRangeLong(result.range.from, result.range.to).split(" — ")[0]
      : formatRangeLong(result.range.from, result.range.to);

  const listProps = {
    items: result.items,
    loadingId: isNavigating ? loadingLogId : undefined,
    activeId: drawerOpen ? initialDetail?.id : undefined,
    disabled: isNavigating,
    onView: openLog,
  };

  return (
    <div className="space-y-6">
      <ReadOnlyNotice />

      <AuditLogFilters
        applied={{ range: query.range, entity: query.entity, action: query.action, actor: query.actor ?? "" }}
        targetLabel={result.target ? targetLabel(result.target) : query.targetId}
        today={result.today}
        actors={actors}
        pending={isNavigating}
        onApply={applyFilters}
        onReset={resetFilters}
        onClear={clearFilter}
      />

      <SectionCard
        id="catatan-aktivitas"
        title="Catatan aktivitas"
        description={
          <>
            <span className="sr-only">Periode </span>
            {rangeText} · waktu dalam WIB
          </>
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
          result.totalItems > 0 && (
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">{summary}</p>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                hrefForPage={(p) => `${pathname}${searchFor({ ...query, page: p })}`}
                onNavigate={goToPage}
                label="Halaman catatan aktivitas"
                showWhenSingle
              />
            </div>
          )
        }
      >
        {/* Diumumkan ke pembaca layar saat filter/halaman berubah; teks terlihat ada di footer */}
        <p aria-live="polite" className="sr-only">
          {summary}
        </p>

        {result.truncated && (
          <p role="status" className="mb-4 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning">
            Catatan terlalu banyak untuk disaring sekaligus, jadi hanya yang terbaru yang diperiksa. Persempit rentang waktu
            atau entitas agar hasilnya lengkap.
          </p>
        )}

        {feedback && (
          <div
            role={feedback.tone === "error" ? "alert" : "status"}
            className={cn(
              "mb-4 flex items-start gap-3 rounded-lg px-4 py-3 text-sm",
              feedback.tone === "error" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"
            )}
          >
            <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 font-medium">{feedback.text}</p>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup pemberitahuan"
              className="-m-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-black/5"
            >
              <AdminIcon name="close" className="h-4 w-4" />
            </button>
          </div>
        )}

        <div aria-busy={isNavigating} className={cn("transition-opacity", isNavigating && "pointer-events-none opacity-60")}>
          {result.scopeTotal === 0 ? (
            <EmptyState
              icon={<AdminIcon name="inbox" className="h-8 w-8" />}
              title="Belum ada catatan aktivitas"
              description="Tindakan admin, pengelola, dan pengguna di seluruh Kabupaten ABC akan tercatat otomatis di sini."
            />
          ) : result.totalItems === 0 ? (
            <EmptyState
              icon={<AdminIcon name="search" className="h-8 w-8" />}
              title="Tidak ada catatan yang cocok"
              description={
                query.actor
                  ? `Tidak ada aktivitas oleh "${query.actor}" pada ${rangeText}. Coba nama/surel lain atau perluas rentang waktu.`
                  : `Tidak ada aktivitas yang cocok pada ${rangeText}. Coba perluas rentang waktu atau longgarkan filter.`
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {query.range.preset !== "all" && (
                    <Button type="button" variant="secondary" size="sm" className="h-11 lg:h-9" onClick={() => navigate({ range: { preset: "all" } })}>
                      Tampilkan semua waktu
                    </Button>
                  )}
                  {filtered && (
                    <Button type="button" variant="outline" size="sm" className="h-11 lg:h-9" onClick={resetFilters}>
                      Atur ulang filter
                    </Button>
                  )}
                </div>
              }
            />
          ) : (
            <>
              <div className="hidden lg:block">
                <AuditLogTable {...listProps} />
              </div>
              <div className="lg:hidden">
                <AuditLogCardList {...listProps} />
              </div>
            </>
          )}
        </div>
      </SectionCard>

      <AuditHelperNote />

      <AuditLogDetailDrawer
        log={initialDetail}
        open={drawerOpen}
        routes={routes}
        shareHref={`${pathname}${buildAuditSearch({ query, logId: initialDetail?.id })}`}
        onClose={closeLog}
      />
    </div>
  );
}
