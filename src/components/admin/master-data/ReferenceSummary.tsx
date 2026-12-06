"use client";

import { formatThresholdSummary } from "@/lib/admin-master-data";
import type { CrowdThresholds, MasterDataTab } from "@/types/admin";
import { formatNumber } from "@/utils/format";

/**
 * Kotak "Referensi wilayah & operasional". Setiap bagian adalah tautan ke tab terkait
 * (href untuk dibuka di tab baru; klik biasa ditangani tanpa memuat ulang).
 */
export default function ReferenceSummary({
  districtCount,
  facilityCount,
  inactiveFacilityCount,
  thresholds,
  hrefForTab,
  onSelectTab,
}: {
  districtCount: number;
  facilityCount: number;
  inactiveFacilityCount: number;
  thresholds: CrowdThresholds;
  hrefForTab: (tab: MasterDataTab) => string;
  onSelectTab: (tab: MasterDataTab) => void;
}) {
  const link = (tab: MasterDataTab, text: string) => (
    <a
      href={hrefForTab(tab)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onSelectTab(tab);
      }}
      className="rounded py-2 font-medium text-primary underline-offset-2 [box-decoration-break:clone] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      {text}
    </a>
  );

  return (
    <section aria-labelledby="referensi-judul" className="rounded-xl border border-slate-200 bg-surface px-4 py-4 sm:px-6">
      <h2 id="referensi-judul" className="text-sm font-semibold text-ink">
        Referensi wilayah &amp; operasional
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {link("kecamatan", `${formatNumber(districtCount)} kecamatan`)}
        <span aria-hidden="true"> · </span>
        <span className="sr-only">, </span>
        {link(
          "fasilitas",
          `${formatNumber(facilityCount)} fasilitas${inactiveFacilityCount ? ` (${formatNumber(inactiveFacilityCount)} nonaktif)` : ""}`
        )}
        <span aria-hidden="true"> · </span>
        <span className="sr-only">, </span>
        Ambang aktif: {link("ambang", formatThresholdSummary(thresholds))}.
      </p>
    </section>
  );
}
