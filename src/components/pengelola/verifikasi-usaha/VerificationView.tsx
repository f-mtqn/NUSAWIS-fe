"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import ListMeta, { NoNextPage } from "@/components/pengelola/shared/ListMeta";
import ReviewDialog from "./ReviewDialog";
import StatusTabs from "./StatusTabs";
import SubmissionList from "./SubmissionList";
import type { BusinessStatusFilter } from "@/types/admin";
import type {
  BusinessSubmissionDetail,
  BusinessSubmissionListResult,
  ManagedDestination,
} from "@/types/pengelola";

/** Verifikasi Usaha: filter status lewat URL + panel tinjau (pratinjau UI). */
export default function VerificationView({
  destination,
  result,
  details,
  status,
}: {
  destination: ManagedDestination;
  result: BusinessSubmissionListResult;
  details: Record<string, BusinessSubmissionDetail>;
  status: BusinessStatusFilter;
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

  const detail = activeId ? details[activeId] : null;

  const openDetail = (id: string) => {
    if (!details[id]) return;
    setActiveId(id);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Card className="rounded-2xl">
        <header className="px-4 pt-4 sm:px-6 sm:pt-5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Pengajuan terkait destinasi</h2>
          <p className="mt-1 text-sm text-muted">
            Semua status · {result.statusCounts.PENDING} menunggu · {result.statusCounts.APPROVED} disetujui ·{" "}
            {result.statusCounts.REJECTED} ditolak
          </p>
        </header>

        <div className="px-4 py-4 sm:px-6">
          <StatusTabs status={status} hrefForStatus={(next) => buildHref({ status: next })} />
          <p className="mt-2 text-xs text-muted">PENDING: menunggu · APPROVED: disetujui · REJECTED: ditolak</p>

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
        Keputusan dilakukan satu per satu setelah memeriksa informasi dan foto pengajuan. Hanya pengajuan terkait{" "}
        {destination.name} yang ditampilkan.
      </p>
      {detail && (
        <ReviewDialog
          key={detail.id}
          detail={detail}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  );
}
