"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { SectionCard } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import {
  buildBusinessSearch,
  hasBusinessFieldFilters,
  type BusinessPageState,
} from "@/lib/admin-business-verification";
import type {
  BusinessDestinationOption,
  BusinessSubmissionDetail,
  BusinessSubmissionListItem,
  BusinessSubmissionListResult,
  BusinessSubmissionQuery,
  ReferenceOption,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import { VerificationNote } from "./shared";
import SubmissionFilters from "./SubmissionFilters";
import SubmissionList from "./SubmissionList";
import SubmissionReviewDrawer from "./SubmissionReviewDrawer";
import type { BusinessVerificationRoutes, DecideSubmission, VerificationFeedback } from "./types";

/**
 * Orkestrator halaman Verifikasi Usaha (klien).
 * - Filter, status, dan halaman di URL → server mengambil data lewat service layer.
 * - ?tinjau=<id> memuat detail pengajuan dari server dan membuka panel tinjau,
 *   meski pengajuannya di luar halaman/filter aktif.
 * - Keputusan lewat Server Action (`decide`) yang lalu menyegarkan data
 *   (penghitung status, Ringkasan, dan jumlah usaha di Kelola Akun & Peran).
 */
export default function VerificationView({
  result,
  destinations,
  state,
  initialDetail,
  linkableDestinations,
  routes,
  decide,
}: {
  result: BusinessSubmissionListResult;
  destinations: BusinessDestinationOption[];
  state: BusinessPageState;
  initialDetail: BusinessSubmissionDetail | null;
  linkableDestinations: ReferenceOption[];
  routes: BusinessVerificationRoutes;
  decide: DecideSubmission;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const { query } = state;

  /* ---------- Umpan balik (termasuk ?tinjau= yang tidak ditemukan) ---------- */
  const missingFeedback = (id?: string): VerificationFeedback | null =>
    id && !initialDetail
      ? { tone: "error", text: `Pengajuan tidak ditemukan. Mungkin sudah dihapus atau tautannya salah.` }
      : null;
  const [feedback, setFeedback] = useState<VerificationFeedback | null>(() => missingFeedback(state.reviewId));
  const [feedbackSource, setFeedbackSource] = useState(state.reviewId);
  if (feedbackSource !== state.reviewId) {
    setFeedbackSource(state.reviewId);
    if (state.reviewId && !initialDetail) setFeedback(missingFeedback(state.reviewId));
  }

  /* ---------- URL ---------- */
  const searchFor = (q: BusinessSubmissionQuery, reviewId?: string) =>
    buildBusinessSearch({ query: q, reviewId });

  const navigate = (patch: Partial<BusinessSubmissionQuery>) => {
    setFeedback(null);
    startNavigation(() => router.push(`${pathname}${searchFor({ ...query, page: 1, ...patch })}`, { scroll: false }));
  };

  const resetFilters = () =>
    navigate({ search: undefined, destinationId: undefined, ownerId: undefined, status: "ALL" });

  const goToPage = (page: number) => {
    navigate({ page });
    const heading = document.getElementById("daftar-pengajuan-judul");
    if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Perbarui URL tanpa memuat ulang data (panel dapat dibagikan / di-refresh)
  const replaceReviewInUrl = (reviewId?: string) =>
    window.history.replaceState(null, "", `${pathname}${searchFor(query, reviewId)}`);

  /* ---------- Panel tinjau (sinkron dengan ?tinjau=) ---------- */
  const [closedReviewId, setClosedReviewId] = useState<string>();
  const [loadingReviewId, setLoadingReviewId] = useState<string>();
  const reviewOpen = initialDetail !== null && initialDetail.id !== closedReviewId;

  const openReview = (item: BusinessSubmissionListItem) => {
    setClosedReviewId(undefined);
    if (initialDetail?.id === item.id && initialDetail.status === item.status) return replaceReviewInUrl(item.id);
    setLoadingReviewId(item.id);
    startNavigation(() => router.push(`${pathname}${searchFor(query, item.id)}`, { scroll: false }));
  };

  const closeReview = () => {
    setClosedReviewId(initialDetail?.id);
    replaceReviewInUrl(undefined);
  };

  /* ---------- Tampilan ---------- */
  const fieldFilters = hasBusinessFieldFilters(query);
  const hasAnyFilter = fieldFilters || query.status !== "ALL";
  const from = result.totalItems ? (result.page - 1) * result.pageSize + 1 : 0;
  const to = Math.min(result.page * result.pageSize, result.totalItems);
  const summary =
    result.totalItems > 0
      ? `Menampilkan ${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(result.totalItems)} data · Halaman ${formatNumber(result.page)} dari ${formatNumber(result.totalPages)}`
      : "Tidak ada data untuk ditampilkan";

  return (
    <div className="space-y-6">
      <SubmissionFilters
        destinations={destinations}
        applied={{ search: query.search ?? "", destinationId: query.destinationId ?? "" }}
        owner={result.owner ?? (query.ownerId ? { id: query.ownerId, name: query.ownerId } : undefined)}
        statusCounts={result.statusCounts}
        activeStatus={query.status}
        hasActiveFilters={hasAnyFilter}
        pending={isNavigating}
        onSearch={(search) => navigate({ search: search || undefined })}
        onDestinationChange={(destinationId) => navigate({ destinationId: destinationId || undefined })}
        onClearOwner={() => navigate({ ownerId: undefined })}
        onStatusChange={(status) => navigate({ status })}
        onReset={resetFilters}
      />

      <SectionCard
        id="daftar-pengajuan"
        title="Daftar pengajuan usaha"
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
                label="Halaman daftar pengajuan usaha"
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
              className="-m-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-black/5"
            >
              <AdminIcon name="close" className="h-4 w-4" />
            </button>
          </div>
        )}

        <div aria-busy={isNavigating} className={cn("transition-opacity", isNavigating && "pointer-events-none opacity-60")}>
          {result.scopeTotal === 0 ? (
            <EmptyState
              icon={<AdminIcon name="store" className="h-8 w-8" />}
              title="Belum ada pengajuan usaha"
              description="Pengajuan usaha dari wisatawan di seluruh Kabupaten ABC akan muncul di sini."
            />
          ) : result.totalItems === 0 && query.status === "PENDING" && !fieldFilters ? (
            <EmptyState
              icon={<AdminIcon name="inbox" className="h-8 w-8" />}
              title="Tidak ada pengajuan menunggu"
              description="Semua pengajuan usaha sudah diputus."
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => navigate({ status: "ALL" })}>
                  Lihat semua pengajuan
                </Button>
              }
            />
          ) : result.totalItems === 0 ? (
            <EmptyState
              icon={<AdminIcon name="search" className="h-8 w-8" />}
              title="Tidak ada pengajuan yang cocok"
              description={
                query.search
                  ? `Tidak ditemukan hasil untuk "${query.search}". Coba nama usaha atau pemilik lain, atau longgarkan filter.`
                  : "Coba pilih destinasi atau status lain."
              }
              action={
                <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                  Atur ulang filter
                </Button>
              }
            />
          ) : (
            <SubmissionList
              items={result.items}
              loadingId={isNavigating ? loadingReviewId : undefined}
              disabled={isNavigating}
              onView={openReview}
            />
          )}
        </div>
      </SectionCard>

      <VerificationNote historyHref={routes.history} />

      <SubmissionReviewDrawer
        submission={initialDetail}
        linkableDestinations={linkableDestinations}
        open={reviewOpen}
        routes={routes}
        decide={decide}
        onClose={closeReview}
        onDecided={({ message, status, submission }) => {
          closeReview();
          setFeedback({
            tone: "success",
            text: message,
            action: routes.accounts
              ? {
                  label: status === "APPROVED" ? `Lihat akun ${submission.owner.name}` : "Lihat akun pemilik",
                  href: `${routes.accounts}?lihat=${encodeURIComponent(submission.owner.id)}`,
                }
              : undefined,
          });
        }}
      />
    </div>
  );
}
