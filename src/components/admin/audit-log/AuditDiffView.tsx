import AdminIcon from "@/components/admin/shell/AdminIcon";
import type { AuditFieldChange, AuditValue } from "@/types/admin";
import { cn } from "@/utils/cn";
import { AuditScalar, isEmptyValue } from "./shared";

type Side = "before" | "after";

const SIDE_META: Record<Side, { label: string; heading: string; box: string; mark: string }> = {
  before: {
    label: "Sebelum",
    heading: "text-danger",
    box: "bg-danger-soft/60",
    mark: "bg-danger-soft text-danger line-through decoration-danger/50",
  },
  after: {
    label: "Sesudah",
    heading: "text-success",
    box: "bg-success-soft/60",
    mark: "bg-success-soft text-success",
  },
};

/** Daftar dengan penanda item yang dihapus (Sebelum) / ditambahkan (Sesudah). */
function ListValue({ side, items, other }: { side: Side; items: string[]; other: string[] }) {
  if (items.length === 0) return <AuditScalar value={null} />;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const changed = !other.includes(item);
        return (
          <li
            key={item}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm",
              changed ? SIDE_META[side].mark : "bg-white text-slate-700 ring-1 ring-inset ring-slate-200"
            )}
          >
            {changed && <span aria-hidden="true">{side === "before" ? "−" : "+"}</span>}
            {item}
            {changed && <span className="sr-only">{side === "before" ? " (dilepas)" : " (ditambahkan)"}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function ValueCell({ side, change }: { side: Side; change: AuditFieldChange }) {
  const value = change[side];
  const other = change[side === "before" ? "after" : "before"];
  const meta = SIDE_META[side];
  const asList = (v: AuditValue) => (Array.isArray(v) ? v : isEmptyValue(v) ? [] : [String(v)]);

  return (
    <div className={cn("min-w-0 p-3", meta.box)}>
      <p className={cn("mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-wide", meta.heading)}>{meta.label}</p>
      <div className="text-sm text-ink">
        {change.format === "list" || Array.isArray(value) ? (
          <ListValue side={side} items={asList(value)} other={asList(other)} />
        ) : (
          <AuditScalar value={value} format={change.format} />
        )}
      </div>
    </div>
  );
}

/**
 * "Lihat perubahan": perbandingan Sebelum vs Sesudah per field.
 * Mobile: bertumpuk (Sebelum di atas); ≥sm: berdampingan. Arti tidak hanya
 * bergantung pada warna (label Sebelum/Sesudah & penanda +/− tersedia untuk pembaca layar).
 */
export default function AuditDiffView({ changes }: { changes: AuditFieldChange[] }) {
  return (
    <section aria-labelledby="audit-diff-judul">
      <h3 id="audit-diff-judul" className="text-sm font-semibold text-ink">
        Perbandingan nilai
        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-600">
          {changes.length} perubahan
        </span>
      </h3>
      <ol className="mt-3 space-y-3">
        {changes.map((change) => (
          <li key={change.field} className="overflow-hidden rounded-lg border border-slate-200">
            <h4 className="border-b border-slate-200 bg-surface px-3 py-2 text-sm font-medium text-ink">{change.label}</h4>
            <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-slate-200">
              <ValueCell side="before" change={change} />
              <div aria-hidden="true" className="flex justify-center border-y border-slate-200 bg-white py-0.5 sm:hidden">
                <AdminIcon name="arrowRight" className="h-3.5 w-3.5 rotate-90 text-muted" />
              </div>
              <ValueCell side="after" change={change} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
