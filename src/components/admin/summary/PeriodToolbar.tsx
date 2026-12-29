"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dropdown, dropdownItemClass } from "@/components/ui/Dropdown";
import { periodLabel } from "@/lib/admin-statistics";
import type { ReportingPeriod } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatDateTimeWib, formatRangeLong } from "@/utils/format";

/**
 * Kartu "Periode pelaporan": pilih periode (disimpan di URL ?periode=) dan
 * tombol perbarui data. Status perubahan diumumkan lewat aria-live.
 */
export default function PeriodToolbar({
  periods,
  selectedId,
  updatedAt,
}: {
  periods: ReportingPeriod[];
  selectedId: string;
  updatedAt: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"period" | "refresh" | null>(null);
  const [message, setMessage] = useState("");

  const selected = periods.find((p) => p.id === selectedId) ?? periods[0];

  const selectPeriod = (period: ReportingPeriod) => {
    if (period.id === selected?.id) return;
    setPendingAction("period");
    setMessage("");
    startTransition(() => {
      router.push(`${pathname}?periode=${encodeURIComponent(period.id)}`, { scroll: false });
      setMessage(`Menampilkan ${periodLabel(period.days)}.`);
    });
  };

  const refresh = () => {
    setPendingAction("refresh");
    setMessage("");
    startTransition(() => {
      router.refresh();
      setMessage("Data diperbarui.");
    });
  };

  if (!selected) return null;

  return (
    <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0 sm:flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Periode pelaporan</p>
        <Dropdown
          label="Pilih periode pelaporan"
          align="start"
          triggerClassName="mt-1 -ml-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg px-2 text-left text-base font-semibold text-ink transition-colors hover:bg-slate-100 aria-expanded:bg-slate-100 sm:text-lg"
          trigger={
            <>
              <AdminIcon name="calendar" className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0 sm:whitespace-nowrap">{periodLabel(selected.days)}</span>
              <AdminIcon name="chevronDown" className="h-4 w-4 shrink-0 text-muted" />
            </>
          }
        >
          {periods.map((p) => {
              const active = p.id === selected.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => selectPeriod(p)}
                  className={cn(dropdownItemClass, active && "font-semibold text-primary-strong")}
                >
                  <span className="flex-1">{periodLabel(p.days)}</span>
                  {active && <AdminIcon name="tick" className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
        </Dropdown>
        <p className="mt-1 text-sm text-muted">{formatRangeLong(selected.start, selected.end)} · diperbarui {formatDateTimeWib(updatedAt)}.</p>
      </div>

      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
        <Button variant="outline" size="sm" onClick={refresh} disabled={isPending} className="shrink-0">
          <AdminIcon
            name="refresh"
            className={cn("h-4 w-4", isPending && pendingAction === "refresh" && "animate-spin")}
          />
          {isPending && pendingAction === "refresh" ? "Memperbarui…" : "Perbarui data"}
        </Button>
        <p role="status" aria-live="polite" className="min-h-5 text-xs text-muted">
          {isPending && pendingAction === "period" ? "Memuat periode…" : !isPending ? message : ""}
        </p>
      </div>
    </Card>
  );
}
