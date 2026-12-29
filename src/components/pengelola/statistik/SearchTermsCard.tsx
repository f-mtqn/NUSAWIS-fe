import AdminIcon from "@/components/admin/shell/AdminIcon";
import { SectionCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import type { SearchTermRow } from "@/types/pengelola";
import { formatNumber, formatPercentDecimal } from "@/utils/format";

/**
 * Tabel kata pencarian populer dengan bar proporsi.
 * BELUM DIPASANG: backend belum punya datanya per destinasi.
 */
export default function SearchTermsCard({
  terms,
  total,
  destinationName,
  periodLabel,
}: {
  terms: SearchTermRow[];
  total: number;
  destinationName: string;
  periodLabel: string;
}) {
  return (
    <SectionCard
      id="pencarian-populer"
      title="Pencarian populer"
      description={`Kata pencarian yang mengarah ke ${destinationName} · ${periodLabel}`}
      className="rounded-2xl"
      bodyClassName="pt-2 sm:pt-3"
      footer={
        <p className="text-xs text-muted sm:text-sm">
          Total {formatNumber(total)} pencarian · Bukan hitungan kunjungan atau orang unik.
        </p>
      }
    >
      {terms.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">Kata pencarian populer untuk {destinationName}</caption>
            <thead>
              <tr className="bg-surface text-left text-xs font-semibold uppercase tracking-wide text-muted">
                <th scope="col" className="px-2 py-3 sm:px-3">
                  Kata pencarian
                </th>
                <th scope="col" className="px-2 py-3 sm:px-3">
                  Jumlah pencarian
                </th>
                <th scope="col" className="px-2 py-3 sm:px-3">
                  Proporsi
                </th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.term} className="border-b border-slate-100 last:border-0">
                  <td className="px-2 py-3 font-medium text-ink sm:px-3">{term.term}</td>
                  <td className="px-2 py-3 tabular-nums text-ink sm:px-3">{formatNumber(term.count)}</td>
                  <td className="px-2 py-3 sm:px-3">
                    <div className="flex items-center gap-2">
                      <span className="w-14 shrink-0 tabular-nums text-ink">{formatPercentDecimal(term.share)}</span>
                      <span aria-hidden="true" className="h-1.5 w-full max-w-24 overflow-hidden rounded-full bg-slate-100">
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${Math.min(100, Math.max(0, term.share))}%` }}
                        />
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={<AdminIcon name="search" className="h-8 w-8" />}
          title="Belum ada data pencarian"
          description="Tidak ada pencarian yang mengarah ke destinasi ini pada periode terpilih."
        />
      )}
    </SectionCard>
  );
}
