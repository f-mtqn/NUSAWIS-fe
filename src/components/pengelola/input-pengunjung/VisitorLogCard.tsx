import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import ListMeta, { NoNextPage } from "@/components/pengelola/shared/ListMeta";
import TablePager from "@/components/pengelola/shared/TablePager";
import type { VisitorLogEntry, VisitorLogTotals } from "@/types/pengelola";
import { formatDateLong, formatNumber, formatTimeWib } from "@/utils/format";

/** Tabel riwayat pencatatan hari ini + total di dalam + paginasi. */
export default function VisitorLogCard({
  entries,
  totals,
  date,
  page,
  pageSize,
  totalPages,
  onPageChange,
}: {
  entries: VisitorLogEntry[];
  totals: VisitorLogTotals;
  date: string;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const activePage = Math.min(Math.max(1, page), totalPages);
  const pageEntries = entries.slice((activePage - 1) * pageSize, activePage * pageSize);

  return (
    <SectionCard
      id="riwayat-pencatatan"
      title="Riwayat pencatatan hari ini"
      description={`${formatDateLong(date)} · Terbaru lebih dahulu · Semua waktu WIB`}
      className="rounded-2xl"
      bodyClassName="pt-1 sm:pt-2"
      footer={
        <div className="w-full space-y-3">
          <ListMeta page={activePage} pageSize={pageSize} totalItems={entries.length} totalPages={totalPages} />
          <TablePager page={activePage} totalPages={totalPages} onPageChange={onPageChange} label="Paginasi riwayat pencatatan" />
          {activePage === totalPages && <NoNextPage />}
        </div>
      }
    >
      {pageEntries.length > 0 ? (
        <>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full border-collapse text-[13px] sm:text-sm">
              <caption className="sr-only">Riwayat pencatatan pengunjung {formatDateLong(date)}</caption>
              <thead>
                <tr className="bg-surface text-left text-[11px] font-semibold uppercase tracking-wide text-muted sm:text-xs">
                  <th scope="col" className="px-2 py-3 sm:px-3">
                    Waktu
                  </th>
                  <th scope="col" className="px-2 py-3 sm:px-3">
                    Tipe
                  </th>
                  <th scope="col" className="px-2 py-3 sm:px-3">
                    Jumlah
                  </th>
                  <th scope="col" className="px-2 py-3 sm:px-3">
                    Pencatat
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageEntries.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-100 last:border-0">
                    <td className="whitespace-nowrap px-2 py-3 tabular-nums sm:px-3">{formatTimeWib(entry.at)}</td>
                    <td className="px-2 py-3 font-medium text-ink sm:px-3">{entry.type}</td>
                    <td className="px-2 py-3 tabular-nums sm:px-3">{formatNumber(entry.count)}</td>
                    <td className="px-2 py-3 text-muted sm:px-3">{entry.recorder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-muted">
            Total MASUK <span className="font-semibold text-ink">{formatNumber(totals.entries)}</span> − KELUAR{" "}
            <span className="font-semibold text-ink">{formatNumber(totals.exits)}</span> ={" "}
            <span className="font-semibold text-ink">{formatNumber(totals.inside)}</span> pengunjung di dalam.
          </p>
        </>
      ) : (
        <EmptyState
          icon={<AdminIcon name="list" className="h-8 w-8" />}
          title="Belum ada pencatatan hari ini"
          description="Pencatatan baru akan muncul di sini setelah Anda menyimpan jumlah pengunjung masuk atau keluar."
        />
      )}
    </SectionCard>
  );
}
