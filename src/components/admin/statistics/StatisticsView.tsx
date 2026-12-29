"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type MouseEvent } from "react";
import CategoryBars from "@/components/admin/charts/CategoryBars";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import {
  STATISTICS_PERIODS,
  buildStatisticsSearch,
  describePeriod,
  describePeriodShort,
  periodLabel,
  statisticsExportFileName,
  statisticsExportSearch,
} from "@/lib/admin-statistics";
import type {
  DestinationRankingItem,
  DestinationRankingResult,
  StatisticsOverview,
  StatisticsReport,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import DailyTrendCard from "./DailyTrendCard";
import DestinationRanking, { RANKING_HEADING_ID } from "./DestinationRanking";
import PeriodExportCard from "./PeriodExportCard";
import PrintReportHeader from "./PrintReportHeader";
import StatKpiGrid from "./StatKpiGrid";
import TopKeywordsCard from "./TopKeywordsCard";
import { DefinitionsNote } from "./shared";
import type { ExportState, StatisticsRoutes } from "./types";

const SCOPE_TEXT = "Seluruh Kabupaten ABC";
const LONGEST_PERIOD = Math.max(...STATISTICS_PERIODS);

/**
 * Orkestrator halaman Statistik & KPI (klien).
 * - Periode & halaman peringkat tersimpan di URL (?hari&halaman) → server mengambil
 *   SEMUA data periode sekaligus lewat service layer, sehingga KPI, grafik, dan
 *   peringkat selalu konsisten.
 * - Ekspor memakai periode aktif: CSV diunduh dari route handler, PDF lewat cetak.
 */
export default function StatisticsView({
  overview,
  ranking,
  routes,
}: {
  overview: StatisticsOverview;
  ranking: DestinationRankingResult;
  routes: StatisticsRoutes;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const [navTarget, setNavTarget] = useState<"period" | "page">("period");
  const { period: active, previousPeriod } = overview;
  const activeShort = describePeriodShort(active);
  const activeText = describePeriod(active);

  /* ---------- Navigasi ---------- */
  const searchFor = (days: number, page = 1) => `${pathname}${buildStatisticsSearch({ days, page })}`;

  const goToPeriod = (days: number) => {
    if (days === overview.days) return;
    setNavTarget("period");
    startNavigation(() => router.push(searchFor(days), { scroll: false }));
  };

  const goToPage = (page: number, event: MouseEvent<HTMLAnchorElement>) => {
    setNavTarget("page");
    event.preventDefault();
    startNavigation(() => router.push(searchFor(overview.days, page), { scroll: false }));
    const heading = document.getElementById(RANKING_HEADING_ID);
    if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ---------- Ekspor ---------- */
  const [exportState, setExportState] = useState<ExportState>({ kind: "idle" });
  const [printItems, setPrintItems] = useState<DestinationRankingItem[] | null>(null);
  const [printRequested, setPrintRequested] = useState(false);

  // Pesan hasil ekspor hilang sendiri setelah beberapa detik
  useEffect(() => {
    if (exportState.kind !== "done" && exportState.kind !== "failed") return;
    const timer = setTimeout(() => setExportState({ kind: "idle" }), 8000);
    return () => clearTimeout(timer);
  }, [exportState]);

  const exportUrl = (format: "csv" | "json") => `${routes.export}${statisticsExportSearch(overview.days, format)}`;

  const exportCsv = async () => {
    setExportState({ kind: "working", format: "csv" });
    const fileName = statisticsExportFileName(active, "csv");
    try {
      const response = await fetch(exportUrl("csv"), { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportState({ kind: "done", format: "csv", text: `CSV ${activeShort} diunduh (${fileName}).` });
    } catch {
      setExportState({ kind: "failed", format: "csv", text: "CSV gagal dibuat. Periksa koneksi lalu coba lagi." });
    }
  };

  const exportPdf = async () => {
    setExportState({ kind: "working", format: "pdf" });
    try {
      // Peringkat lengkap untuk laporan cetak (layar hanya menampilkan satu halaman)
      const response = await fetch(exportUrl("json"), { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const report = (await response.json()) as StatisticsReport;
      setPrintItems(report.ranking);
      setPrintRequested(true);
    } catch {
      setExportState({ kind: "failed", format: "pdf", text: "Laporan PDF gagal disiapkan. Coba lagi." });
    }
  };

  // Cetak setelah daftar lengkap ter-render. Judul dokumen = nama file PDF bawaan.
  useEffect(() => {
    if (!printRequested) return;
    const fileTitle = statisticsExportFileName(active, "pdf").replace(/\.pdf$/, "");
    const frame = requestAnimationFrame(() => {
      const previousTitle = document.title;
      const restore = () => {
        document.title = previousTitle;
        setPrintItems(null);
      };
      window.addEventListener("afterprint", restore, { once: true });
      document.title = fileTitle;
      setPrintRequested(false);
      setExportState({
        kind: "done",
        format: "pdf",
        text: `Dialog cetak dibuka untuk ${activeShort}. Pilih “Simpan sebagai PDF” untuk menyimpan laporan.`,
      });
      window.print();
    });
    return () => cancelAnimationFrame(frame);
  }, [printRequested, active, activeShort]);

  /* ---------- Tampilan ---------- */
  const periodPending = isNavigating && navTarget === "period";
  const pagePending = isNavigating && navTarget === "page";
  const { kpis } = overview;
  const isEmpty = kpis.visits.total === 0 && kpis.searches.total === 0 && kpis.pageViews.total === 0;

  return (
    <div className="space-y-4 sm:space-y-6 print:space-y-4">
      <PrintReportHeader periodText={activeText} scopeText={SCOPE_TEXT} updatedAt={overview.updatedAt} />

      <PeriodExportCard
        days={overview.days}
        pending={periodPending}
        updatedAt={overview.updatedAt}
        activeLabel={activeShort}
        exportState={exportState}
        hrefForDays={(days) => searchFor(days)}
        onSelectDays={goToPeriod}
        onExportCsv={exportCsv}
        onExportPdf={exportPdf}
      />

      <p aria-live="polite" className="sr-only">
        {periodPending ? "Memuat statistik…" : `Menampilkan statistik ${periodLabel(overview.days)}, ${activeText}.`}
      </p>

      <div
        aria-busy={periodPending || undefined}
        className={cn("space-y-4 transition-opacity sm:space-y-6 print:space-y-4", periodPending && "pointer-events-none opacity-60")}
      >
        {isEmpty ? (
          <Card>
            <EmptyState
              icon={<AdminIcon name="chart" className="h-8 w-8" />}
              title="Belum ada data pada periode ini"
              description={`Tidak ada kunjungan, pencarian, atau halaman dilihat untuk ${activeText}. Coba periode yang lebih panjang.`}
              action={
                overview.days !== LONGEST_PERIOD && (
                  <button type="button" onClick={() => goToPeriod(LONGEST_PERIOD)} className={buttonClasses({ variant: "outline" })}>
                    Tampilkan {periodLabel(LONGEST_PERIOD)}
                  </button>
                )
              }
            />
          </Card>
        ) : (
          <>
            <section aria-label={`Indikator utama, ${activeText}`}>
              <StatKpiGrid kpis={kpis} periodLabel={activeShort} previousLabel={previousPeriod && describePeriodShort(previousPeriod)} />
            </section>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2 print:block print:space-y-4">
              <DailyTrendCard
                id="kunjungan-harian"
                title="Kunjungan per hari"
                description={`Jumlah masuk, bukan pengunjung di dalam · ${activeText}`}
                daily={overview.visitsDaily}
                total={kpis.visits.total}
                unit="kunjungan"
                className="print:break-inside-avoid"
              />
              <CategoryBars categories={overview.categories} className="print:break-inside-avoid" />
              <DailyTrendCard
                id="pencarian-harian"
                title="Pencarian per hari"
                description={`Jumlah pencarian yang dikirim · ${activeText}`}
                daily={overview.searchesDaily}
                total={kpis.searches.total}
                unit="pencarian"
                className="print:break-inside-avoid"
              />
              <TopKeywordsCard keywords={overview.topKeywords} periodText={activeText} className="print:break-inside-avoid" />
            </div>

            <div aria-busy={pagePending || undefined} className={cn("transition-opacity", pagePending && "opacity-60")}>
              <DestinationRanking
                result={ranking}
                printItems={printItems}
                routes={routes}
                periodText={activeText}
                hrefForPage={(page) => searchFor(overview.days, page)}
                onNavigate={goToPage}
              />
            </div>
          </>
        )}

        <DefinitionsNote summaryHref={routes.summary} />
      </div>
    </div>
  );
}
