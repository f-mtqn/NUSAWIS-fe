"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  hasPeriodErrors,
  lastDays,
  validatePeriod,
  type PeriodErrors,
} from "@/lib/pengelola-statistics";
import type { StatisticsPeriod } from "@/types/admin";
import DateField from "./DateField";

/** Kartu periode laporan: dua tanggal, terapkan periode, atau 7 hari terakhir. */
export default function PeriodCard({
  destinationId,
  period,
  availableRange,
  invalidPeriod,
}: {
  destinationId: string;
  period: StatisticsPeriod;
  availableRange: StatisticsPeriod;
  invalidPeriod?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [from, setFrom] = useState(period.from);
  const [to, setTo] = useState(period.to);
  const [errors, setErrors] = useState<PeriodErrors>({});

  const push = (params: URLSearchParams) => {
    const simulate = searchParams.get("simulate");
    if (simulate) params.set("simulate", simulate);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const apply = () => {
    const next = validatePeriod(from, to, availableRange);
    setErrors(next);
    if (hasPeriodErrors(next)) return;
    const params = new URLSearchParams();
    params.set("destinasi", destinationId);
    params.set("dari", from);
    params.set("sampai", to);
    push(params);
  };

  const lastSeven = () => {
    const next = lastDays(availableRange.to, 7);
    setFrom(next.from);
    setTo(next.to);
    setErrors({});
    const params = new URLSearchParams();
    params.set("destinasi", destinationId);
    push(params);
  };

  return (
    <Card className="rounded-2xl p-4 sm:p-5">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Periode laporan</h2>

      {invalidPeriod && (
        <p role="alert" className="mt-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2 text-xs text-ink">
          Periode pada tautan tidak valid; menampilkan 7 hari terakhir.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <DateField
          id="tanggal-mulai"
          label="Tanggal mulai"
          value={from}
          min={availableRange.from}
          max={to || availableRange.to}
          error={errors.from}
          onChange={(value) => {
            setFrom(value);
            setErrors((current) => ({ ...current, from: undefined }));
          }}
        />
        <DateField
          id="tanggal-selesai"
          label="Tanggal selesai"
          value={to}
          min={from || availableRange.from}
          max={availableRange.to}
          error={errors.to}
          onChange={(value) => {
            setTo(value);
            setErrors((current) => ({ ...current, to: undefined }));
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={apply}>Terapkan periode</Button>
        <Button variant="outline" onClick={lastSeven}>
          7 hari terakhir
        </Button>
      </div>

      <p className="mt-3 text-xs text-muted">Hari terakhir hingga 10.30 WIB · Hanya destinasi terpilih.</p>
    </Card>
  );
}
