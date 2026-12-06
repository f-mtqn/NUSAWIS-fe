import type { AuditSnapshotField } from "@/types/admin";
import { cn } from "@/utils/cn";
import { AuditScalar } from "./shared";

/** "Lihat rincian": data yang tercatat saat entitas diajukan/dibuat (hanya-baca). */
export default function AuditSnapshotView({ fields }: { fields: AuditSnapshotField[] }) {
  return (
    <section aria-labelledby="audit-snapshot-judul">
      <h3 id="audit-snapshot-judul" className="text-sm font-semibold text-ink">
        Data yang dicatat
      </h3>
      <dl className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
        {fields.map((f) => (
          <div key={f.field} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-xs text-muted sm:pt-0.5">{f.label}</dt>
            <dd className={cn("min-w-0 text-sm text-ink")}>
              {Array.isArray(f.value) && f.value.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {f.value.map((v) => (
                    <li key={v} className="rounded-md bg-slate-100 px-2 py-0.5">
                      {v}
                    </li>
                  ))}
                </ul>
              ) : (
                <AuditScalar value={f.value} format={f.format} />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
