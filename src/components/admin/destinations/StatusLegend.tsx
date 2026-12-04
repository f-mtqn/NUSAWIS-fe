import Link from "next/link";
import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { DestinationStatusBadge } from "./shared";

/** Legenda status di bagian bawah halaman. */
export default function StatusLegend({ historyHref }: { historyHref: string }) {
  return (
    <footer className="mt-6 text-xs text-muted">
      <h2 className="sr-only">Keterangan status</h2>
      <dl className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {DESTINATION_STATUS_ORDER.map((s) => (
          <div key={s} className="flex items-center gap-1.5">
            <dt>
              <DestinationStatusBadge status={s} />
            </dt>
            <dd>{DESTINATION_STATUS_META[s].short}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2">
        Perubahan status dicatat di{" "}
        <Link href={historyHref} className="-my-2 inline-block py-2 font-medium text-primary hover:underline">
          Riwayat Perubahan
        </Link>
        .
      </p>
    </footer>
  );
}
