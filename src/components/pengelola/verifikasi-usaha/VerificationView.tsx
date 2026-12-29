"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import ListMeta, { NoNextPage } from "@/components/ui/ListMeta";
import ReviewDialog from "./ReviewDialog";
import StatusTabs from "./StatusTabs";
import SubmissionList from "./SubmissionList";
import type { BusinessReviewPage } from "@/services/pengelola";
import type { BusinessDecisionInput, BusinessDecisionResult, BusinessStatusFilter, ReferenceOption } from "@/types/admin";

/** Verifikasi Usaha: filter status lewat URL + panel tinjau untuk menyetujui / menolak. */
export default function VerificationView({
  result,
  linkableDestinations,
  status,
  decide,
}: {
  result: BusinessReviewPage;
  /** Destinasi tugas yang belum ditautkan ke usaha */
  linkableDestinations: ReferenceOption[];
  status: BusinessStatusFilter;
  decide: (request: { id: string; input: BusinessDecisionInput }) => Promise<BusinessDecisionResult>;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const buildHref = ({ status: nextStatus, page }: { status?: BusinessStatusFilter; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextStatus !== undefined) {
      if (nextStatus === "ALL") params.delete("status");
      else params.set("status", nextStatus.toLowerCase());
    }
    if (page !== undefined) {
      if (page > 1) params.set("halaman", String(page));
      else params.delete("halaman");
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const detail = result.items.find((item) => item.id === activeId);
  const [feedback, setFeedback] = useState("");

  const openDetail = (id: string) => {
    setFeedback("");
    setActiveId(id);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Card className="rounded-2xl">
        <header className="px-4 pt-4 sm:px-6 sm:pt-5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Pengajuan usaha</h2>
          <p className="mt-1 text-sm text-muted">
            Semua status · {result.statusCounts.PENDING} menunggu · {result.statusCounts.APPROVED} disetujui ·{" "}
            {result.statusCounts.REJECTED} ditolak
          </p>
        </header>

        <div className="px-4 py-4 sm:px-6">
          <StatusTabs status={status} hrefForStatus={(next) => buildHref({ status: next })} />
          <p className="mt-2 text-xs text-muted">PENDING: menunggu · APPROVED: disetujui · REJECTED: ditolak</p>

          {feedback && (
            <p role="status" className="mt-4 flex items-start gap-2 rounded-lg bg-success-soft px-3 py-2 text-sm font-medium text-success">
              <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
              {feedback}
            </p>
          )}

          <div className="mt-4">
            <SubmissionList items={result.items} onOpen={openDetail} />
          </div>
        </div>

        <footer className="flex w-full flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:px-6">
          <ListMeta
            page={result.page}
            pageSize={result.pageSize}
            totalItems={result.totalItems}
            totalPages={result.totalPages}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Pagination
              page={result.page}
              totalPages={result.totalPages}
              hrefForPage={(page) => buildHref({ page })}
              showWhenSingle
              label="Paginasi pengajuan"
            />
            {result.page === result.totalPages && <NoNextPage />}
          </div>
        </footer>
      </Card>
      <p className="text-sm text-muted">
        Keputusan dilakukan satu per satu dan tidak dapat diubah lagi. Pengajuan baru belum terikat destinasi mana pun, jadi
        daftar ini mencakup seluruh Kabupaten ABC.
      </p>
      {detail && (
        <ReviewDialog
          key={detail.id}
          detail={detail}
          open={dialogOpen}
          linkableDestinations={linkableDestinations}
          decide={decide}
          onClose={() => setDialogOpen(false)}
          onDecided={(message) => {
            setDialogOpen(false);
            setFeedback(message);
          }}
        />
      )}
    </div>
  );
}
