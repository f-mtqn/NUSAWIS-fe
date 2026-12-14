"use client";

import type { FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { cn } from "@/utils/cn";
import type { VisitorEntryType } from "@/types/pengelola";

/** Form pencatatan MASUK/KELUAR dengan stepper jumlah 44px. */
export default function EntryFormCard({
  type,
  count,
  onTypeChange,
  onCountChange,
  onStep,
  onSubmit,
  saving,
  error,
  feedback,
}: {
  type: VisitorEntryType;
  count: string;
  onTypeChange: (type: VisitorEntryType) => void;
  onCountChange: (value: string) => void;
  onStep: (delta: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  saving: boolean;
  error?: string;
  feedback?: string;
}) {
  return (
    <Card className="rounded-2xl p-4 sm:p-5">
      <h2 className="text-lg font-semibold tracking-tight text-ink">Catat perubahan</h2>

      <form onSubmit={onSubmit} className="mt-4 space-y-5">
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Tipe pencatatan</p>
          <div role="group" aria-label="Tipe pencatatan" className="inline-flex rounded-lg border border-line bg-white p-0.5">
            {(["MASUK", "KELUAR"] as const).map((option) => {
              const active = type === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  disabled={saving}
                  onClick={() => onTypeChange(option)}
                  className={cn(
                    "inline-flex min-h-11 min-w-20 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors disabled:opacity-60",
                    active ? "bg-primary text-white shadow-sm" : "text-primary hover:bg-primary-soft"
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <FormField
          id="jumlah-pengunjung"
          label="Jumlah"
          hint="Bilangan bulat, minimal 1 pengunjung."
          error={error}
        >
          {(a11y) => (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStep(-1)}
                disabled={saving}
                aria-label="Kurangi jumlah pengunjung"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
              >
                <AdminIcon name="minus" className="h-5 w-5" />
              </button>
              <input
                {...a11y}
                value={count}
                inputMode="numeric"
                autoComplete="off"
                aria-label="Jumlah pengunjung"
                disabled={saving}
                onChange={(e) => onCountChange(e.target.value.replace(/\D/g, "").slice(0, 5))}
                onBlur={() => {
                  if (!count.trim()) onCountChange("1");
                }}
                className={cn(
                  "h-12 min-w-0 flex-1 rounded-lg border bg-white text-center text-lg font-semibold text-ink tabular-nums transition-colors",
                  "focus:outline-none focus:ring-2",
                  error
                    ? "border-danger focus:ring-danger/20"
                    : "border-line hover:border-slate-400 focus:border-primary focus:ring-primary/20"
                )}
              />
              <button
                type="button"
                onClick={() => onStep(1)}
                disabled={saving}
                aria-label="Tambah jumlah pengunjung"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
              >
                <AdminIcon name="plus" className="h-5 w-5" />
              </button>
            </div>
          )}
        </FormField>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving} className="min-w-24">
            {saving ? (
              <>
                <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />
                Menyimpan…
              </>
            ) : (
              "Simpan"
            )}
          </Button>
          {feedback && (
            <p role="status" className="flex items-start gap-1.5 text-sm font-medium text-success">
              <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
              {feedback}
            </p>
          )}
        </div>

        <div className="space-y-1 border-t border-slate-100 pt-4">
          <p className="text-sm text-ink">Penghitung direset setiap pukul 00.00</p>
          <p className="text-xs leading-relaxed text-muted">
            Riwayat pencatatan tetap tersedia. Jumlah saat ini berasal dari pencatatan hari ini.
          </p>
        </div>
      </form>
    </Card>
  );
}
