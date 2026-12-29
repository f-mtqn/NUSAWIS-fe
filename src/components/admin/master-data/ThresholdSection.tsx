"use client";

import { useId, useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AffixInput, FormField } from "@/components/ui/FormField";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CROWD_LEVELS,
  CROWD_LEVEL_META,
  crowdLevelFor,
  crowdRanges,
  parseWholePercent,
  validateThresholdsInput,
} from "@/lib/admin-master-data";
import type { CrowdThresholds, CrowdThresholdsInput } from "@/types/admin";
import { cn } from "@/utils/cn";
import FormDialog from "@/components/ui/FormDialog";
import type { MasterDataActions, Notify } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

const SEGMENT_BG = { success: "bg-success", warning: "bg-warning", danger: "bg-danger" } as const;

const FIELD_IDS: Record<keyof CrowdThresholdsInput, string> = {
  quietBelow: "ambang-sepi",
  busyAbove: "ambang-ramai",
};

/**
 * Tab "Ambang Keramaian": dua batas persen menentukan tiga tingkat.
 * Pratinjau berubah saat mengetik; penyimpanan meminta konfirmasi karena berlaku
 * untuk seluruh destinasi.
 */
export default function ThresholdSection({
  thresholds,
  save,
  notify,
}: {
  thresholds: CrowdThresholds;
  save: MasterDataActions["saveThresholds"];
  notify: Notify;
}) {
  const savedKey = `${thresholds.quietBelow}-${thresholds.busyAbove}`;
  const [seenKey, setSeenKey] = useState(savedKey);
  const [quiet, setQuiet] = useState(String(thresholds.quietBelow));
  const [busy, setBusy] = useState(String(thresholds.busyAbove));
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [sample, setSample] = useState(55);
  const sampleId = useId();

  // Data tersimpan berubah (setelah simpan / dari server) → isi ulang form
  if (seenKey !== savedKey) {
    setSeenKey(savedKey);
    setQuiet(String(thresholds.quietBelow));
    setBusy(String(thresholds.busyAbove));
    setSubmitted(false);
  }

  const mutation = useMasterDataMutation((text) => {
    setConfirming(false);
    notify({ tone: "success", text });
  });

  const input: CrowdThresholdsInput = { quietBelow: parseWholePercent(quiet), busyAbove: parseWholePercent(busy) };
  const clientErrors = validateThresholdsInput(input);
  const valid = Object.keys(clientErrors).length === 0;
  const errorFor = (key: keyof CrowdThresholdsInput) =>
    ((submitted || confirming) && clientErrors[key]) || mutation.serverErrors[key] || undefined;
  const dirty = input.quietBelow !== thresholds.quietBelow || input.busyAbove !== thresholds.busyAbove;

  // Pratinjau memakai nilai valid terakhir (draf bila valid, selain itu yang tersimpan)
  const preview = valid ? input : thresholds;
  const ranges = crowdRanges(preview);
  const savedRanges = crowdRanges(thresholds);
  const sampleLevel = crowdLevelFor(sample, preview);
  // Batas RAMAI boleh sampai 200% kapasitas; bilah diperlebar bila melewati 100%
  const scale = preview.busyAbove >= 100 ? 200 : 100;
  const position = (percent: number) => `${(percent / scale) * 100}%`;

  const reset = () => {
    setQuiet(String(thresholds.quietBelow));
    setBusy(String(thresholds.busyAbove));
    setSubmitted(false);
    mutation.reset();
  };

  const requestSave = () => {
    setSubmitted(true);
    const first = (Object.keys(FIELD_IDS) as (keyof CrowdThresholdsInput)[]).find((k) => clientErrors[k]);
    if (first) {
      document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    if (dirty) setConfirming(true);
  };

  const percentField = (key: keyof CrowdThresholdsInput, label: string, hint: string, value: string, set: (v: string) => void) => (
    <FormField id={FIELD_IDS[key]} label={label} required hint={hint} error={errorFor(key)}>
      {(field) => (
        <AffixInput
          {...field}
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={value}
          suffix="%"
          invalid={Boolean(errorFor(key))}
          onChange={(e) => {
            set(e.target.value.replace(/\D/g, ""));
            mutation.clearServerError(key);
          }}
          className="font-semibold tabular-nums"
        />
      )}
    </FormField>
  );

  return (
    <Card aria-labelledby="ambang-judul" className="flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="min-w-0 flex-1">
          <h2 id="ambang-judul" className="text-lg font-semibold tracking-tight text-ink">
            Ambang keramaian
          </h2>
          <p className="mt-1 text-sm text-muted">
            Persentase pengunjung terhadap kapasitas menentukan label keramaian yang dilihat wisatawan di seluruh destinasi.
          </p>
        </div>
        {dirty && <StatusBadge label="Belum disimpan" tone="warning" />}
      </header>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          requestSave();
        }}
        className="space-y-6 px-4 py-4 sm:px-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {percentField("quietBelow", "SEPI jika di bawah", "Batas atas tingkat SEPI.", quiet, setQuiet)}
          {percentField("busyAbove", "RAMAI jika di atas", "Batas bawah tingkat RAMAI.", busy, setBusy)}
        </div>

        <section aria-labelledby="ambang-pratinjau-judul" className="space-y-3">
          <h3 id="ambang-pratinjau-judul" className="text-sm font-semibold text-ink">
            Pratinjau tingkat {dirty && valid && <span className="font-normal text-muted">(draf)</span>}
          </h3>

          {/* Bilah 0% sampai `scale` */}
          <div aria-hidden="true">
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
              {CROWD_LEVELS.map((level) => (
                <div
                  key={level}
                  style={{ width: position((level === "RAMAI" ? scale : ranges[level].to) - ranges[level].from) }}
                  className={cn("h-full transition-[width] duration-200 motion-reduce:transition-none", SEGMENT_BG[CROWD_LEVEL_META[level].tone])}
                />
              ))}
            </div>
            <div className="relative mt-1 h-4 text-[11px] tabular-nums text-muted">
              <span className="absolute left-0">0%</span>
              <span className="absolute -translate-x-1/2" style={{ left: position(preview.quietBelow) }}>
                {preview.quietBelow}%
              </span>
              <span className="absolute -translate-x-1/2" style={{ left: position(preview.busyAbove) }}>
                {preview.busyAbove}%
              </span>
              <span className="absolute right-0">{scale}%</span>
            </div>
          </div>

          <ul className="grid gap-3 md:grid-cols-3">
            {CROWD_LEVELS.map((level) => {
              const meta = CROWD_LEVEL_META[level];
              const changed = ranges[level].text !== savedRanges[level].text;
              return (
                <li key={level} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={level} tone={meta.tone} />
                    <span className="text-base font-semibold tabular-nums text-ink">{ranges[level].text}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted">{meta.hint}</p>
                  {changed && (
                    <p className="mt-2 text-xs font-medium text-warning">Sebelumnya {savedRanges[level].text}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby={`${sampleId}-judul`} className="rounded-lg bg-surface p-4">
          <h3 id={`${sampleId}-judul`} className="text-sm font-semibold text-ink">
            Uji persentase
          </h3>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor={sampleId} className="sr-only">
              Persentase pengunjung terhadap kapasitas
            </label>
            <input
              id={sampleId}
              type="range"
              min={0}
              max={scale}
              value={sample}
              onChange={(e) => setSample(Number(e.target.value))}
              aria-valuetext={`${sample}%, ${sampleLevel}`}
              className="h-11 w-full flex-1 cursor-pointer accent-primary"
            />
            <p aria-live="polite" className="flex shrink-0 items-center gap-2 text-sm text-ink sm:w-56 sm:justify-end">
              <span className="font-semibold tabular-nums">{sample}% terisi</span>
              <span aria-hidden="true">→</span>
              <StatusBadge label={sampleLevel} tone={CROWD_LEVEL_META[sampleLevel].tone} />
            </p>
          </div>
          <p className="mt-2 text-xs text-muted">
            Contoh: destinasi berkapasitas 200 orang dengan {Math.round((sample / 100) * 200)} pengunjung.
          </p>
        </section>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Setiap perubahan ambang tercatat di Riwayat Perubahan.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={reset} disabled={!dirty || mutation.pending}>
              <AdminIcon name="refresh" className="h-4 w-4" />
              Kembalikan
            </Button>
            <Button type="submit" disabled={!dirty || mutation.pending}>
              Simpan ambang
            </Button>
          </div>
        </div>
      </form>

      <FormDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Terapkan ambang keramaian baru?"
        description="Label keramaian seluruh destinasi di Kabupaten ABC akan dihitung ulang dengan ambang ini."
        pending={mutation.pending}
        failure={mutation.failure}
        submitLabel="Terapkan ambang"
        pendingLabel="Menerapkan…"
        onSubmit={() => mutation.run(() => save({ input }))}
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Perbandingan ambang lama dan baru</caption>
          <thead>
            <tr className="text-xs text-muted">
              <th scope="col" className="pb-2 font-medium">
                Tingkat
              </th>
              <th scope="col" className="pb-2 font-medium">
                Saat ini
              </th>
              <th scope="col" className="pb-2 font-medium">
                Baru
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CROWD_LEVELS.map((level) => (
              <tr key={level}>
                <th scope="row" className="py-2.5 font-normal">
                  <StatusBadge label={level} tone={CROWD_LEVEL_META[level].tone} />
                </th>
                <td className="py-2.5 tabular-nums text-muted">{savedRanges[level].text}</td>
                <td className="py-2.5 font-semibold tabular-nums text-ink">{crowdRanges(input)[level].text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FormDialog>
    </Card>
  );
}
