"use client";

import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import BusinessStatusBadge from "@/components/pengelola/shared/BusinessStatusBadge";
import type { BusinessSubmissionRow } from "@/types/pengelola";
import { formatDateLong } from "@/utils/format";

/** Daftar pengajuan: tabel berbaris kartu di desktop, kartu bertumpuk di mobile. */
export default function SubmissionList({
  items,
  onOpen,
}: {
  items: BusinessSubmissionRow[];
  onOpen: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<AdminIcon name="store" className="h-8 w-8" />}
        title="Tidak ada pengajuan pada filter ini"
        description="Ubah filter status untuk melihat pengajuan lain yang terkait destinasi Anda."
      />
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-sm">
            <caption className="sr-only">Pengajuan usaha yang terkait destinasi</caption>
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted">
                {["Nama usaha", "Pemilik", "Tanggal pengajuan", "Status", "Aksi"].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="bg-surface px-4 py-3 font-semibold first:rounded-l-lg last:rounded-r-lg"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <td className="rounded-l-xl border-y border-l border-slate-200 px-4 py-3.5">
                    <p className="font-medium text-ink">{item.businessName}</p>
                    <p className="mt-0.5 text-xs text-muted">{item.category}</p>
                  </td>
                  <td className="border-y border-slate-200 px-4 py-3.5 text-ink">{item.ownerName}</td>
                  <td className="border-y border-slate-200 px-4 py-3.5 text-ink">
                    {formatDateLong(item.submittedAt)}
                  </td>
                  <td className="border-y border-slate-200 px-4 py-3.5">
                    <BusinessStatusBadge status={item.status} />
                  </td>
                  <td className="rounded-r-xl border-y border-r border-slate-200 px-4 py-3.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpen(item.id)}
                      className="min-h-11 border-primary/40 text-primary hover:border-primary lg:min-h-9"
                    >
                      Lihat detail
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="space-y-3 md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <Card className="rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{item.businessName}</p>
                  <p className="mt-0.5 text-xs text-muted">{item.category}</p>
                </div>
                <BusinessStatusBadge status={item.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                <div>
                  <dt className="text-muted">Pemilik</dt>
                  <dd className="mt-0.5 font-medium text-ink">{item.ownerName}</dd>
                </div>
                <div>
                  <dt className="text-muted">Tanggal pengajuan</dt>
                  <dd className="mt-0.5 font-medium text-ink">{formatDateLong(item.submittedAt)}</dd>
                </div>
              </dl>
              <Button variant="outline" onClick={() => onOpen(item.id)} className="mt-3 w-full border-primary/40 text-primary">
                Lihat detail
              </Button>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
