"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type MouseEvent } from "react";
import CategoryBars from "@/components/admin/charts/CategoryBars";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import {
  buildStatisticsSearch,
  describePeriod,
  describePeriodShort,
  hasErrors,
  isSamePeriod,
  statisticsExportFileName,
  statisticsExportSearch,
  validateStatisticsPeriod,
  type StatisticsPageState,
} from "@/lib/admin-statistics";
import type {
  DestinationRankingItem,
  DestinationRankingResult,
  StatisticsOverview,
  StatisticsPeriod,
  StatisticsReport,
} from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import DailyTrendCard from "./DailyTrendCard";
import DestinationRanking, { RANKING_HEADING_ID } from "./DestinationRanking";
import PeriodExportCard from "./PeriodExportCard";
import PrintReportHeader from "./PrintReportHeader";
import RatingDistributionCard from "./RatingDistributionCard";
import StatKpiGrid from "./StatKpiGrid";
import { DefinitionsNote, FeedbackBanner } from "./shared";
import type { ExportState, StatisticsFeedback, StatisticsRoutes } from "./types";

const SCOPE_TEXT = "Seluruh Kabupaten ABC";
const DESTINATION_SCOPE_TEXT = "Semua destinasi Kabupaten ABC";
const FIELD_IDS = { from: "statistik-mulai", to: "statistik-selesai" } as const;

/**
 * Orkestrator halaman Statistik & KPI (klien).
 * - Periode & halaman peringkat tersimpan di URL (?dari&sampai&halaman) → server
 *   mengambil SEMUA data periode sekaligus lewat service layer, sehingga KPI, grafik,
 *   kategori, rating, dan peringkat selalu konsisten.
 * - Tanggal di form adalah draf; divalidasi lalu diterapkan dengan "Terapkan periode".
 * - Ekspor memakai periode aktif: CSV diunduh dari route handler, PDF lewat cetak.
 */
export default function StatisticsView({
  overview,
  ranking,
  state,
  routes,
}: {
  overview: StatisticsOverview;
  ranking: DestinationRankingResult;
  state: StatisticsPageState;
  routes: StatisticsRoutes;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, startNavigation] = useTransition();
  const [navTarget, setNavTarget] = useState<"period" | "page">("period");
  const { period: active, defaultPeriod, availableRange } = overview;
  const activeShort = describePeriodShort(active);
  const activeText = describePeriod(active);

  /* ---------- Draf periode (disinkronkan saat periode aktif berubah) ---------- */
  const activeKey = `${active.from}_${active.to}`;
  const [draft, setDraft] = useState<StatisticsPeriod>(active);
  const [touched, setTouched] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [syncedKey, setSyncedKey] = useState(activeKey);
  if (syncedKey !== activeKey) {
    setSyncedKey(activeKey);
    setDraft(active);
    setTouched(false);
    setAnnouncement(`Statistik diperbarui untuk periode ${activeText}.`);
  }

  const errors = touched ? validateStatisticsPeriod(draft.from, draft.to, availableRange) : {};
  const dirty = !isSamePeriod(draft, active);

  /* ---------- Umpan balik dari URL ---------- */
  const feedbackFor = (): StatisticsFeedback | null => {
    if (state.periodInvalid) {
      return { tone: "warning", text: `Periode pada tautan tidak valid. Menampilkan 7 hari terakhir (${activeShort}).` };
    }
    if (active.from < availableRange.from || active.to > availableRange.to) {
      return {
        tone: "info",
        text: `Data tersedia ${describePeriod(availableRange)}. Sebagian periode yang dipilih berada di luar rentang tersebut.`,
      };
    }
    return null;
  };
  const feedbackKey = `${state.periodInvalid ? 1 : 0}|${activeKey}`;
  const [feedback, setFeedback] = useState(feedbackFor);
  const [feedbackSource, setFeedbackSource] = useState(feedbackKey);
  if (feedbackSource !== feedbackKey) {
    setFeedbackSource(feedbackKey);
    setFeedback(feedbackFor());
  }

  /* ---------- Navigasi ---------- */
  const searchFor = (period: StatisticsPeriod, page = 1) =>
    `${pathname}${buildStatisticsSearch({ period, defaultPeriod, page, simulate: state.simulate })}`;

  const goToPeriod = (period: StatisticsPeriod) => {
    setNavTarget("period");
    startNavigation(() => router.push(searchFor(period), { scroll: false }));
  };

  const changeDraft = (field: keyof StatisticsPeriod, value: string) => setDraft((d) => ({ ...d, [field]: value }));

  const apply = () => {
    setTouched(true);
    const result = validateStatisticsPeriod(draft.from, draft.to, availableRange);
    if (hasErrors(result)) {
      document.getElementById(result.from ? FIELD_IDS.from : FIELD_IDS.to)?.focus();
      return;
    }
    if (!dirty) {
      setAnnouncement(`Periode ${activeText} sudah diterapkan.`);
      return;
    }
    goToPeriod(draft);
  };

  const resetPeriod = () => goToPeriod(defaultPeriod);

  const goToPage = (page: number, event: MouseEvent<HTMLAnchorElement>) => {
    setNavTarget("page");
    event.preventDefault();
    startNavigation(() => router.push(searchFor(active, page), { scroll: false }));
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

  const exportUrl = (format: "csv" | "json") => `${routes.export}${statisticsExportSearch(active, format, state.simulate)}`;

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
  const isEmpty = kpis.visits.total === 0 && kpis.searches.total === 0 && kpis.rating.reviewCount === 0;

  return (
    <div className="space-y-4 sm:space-y-6 print:space-y-4">
      <PrintReportHeader periodText={activeText} scopeText={SCOPE_TEXT} updatedAt={overview.updatedAt} />

      {feedback && <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />}

      <PeriodExportCard
        draft={draft}
        errors={errors}
        availableRange={availableRange}
        dirty={dirty}
        pending={periodPending}
        updatedAt={overview.updatedAt}
        activeLabel={activeShort}
        exportState={exportState}
        onChange={changeDraft}
        onApply={apply}
        onExportCsv={exportCsv}
        onExportPdf={exportPdf}
      />

      <p aria-live="polite" className="sr-only">
        {announcement}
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
              description={`Tidak ada kunjungan, pencarian, atau ulasan tercatat untuk ${activeText}. Coba periode lain.`}
              action={
                !isSamePeriod(active, defaultPeriod) && (
                  <button type="button" onClick={resetPeriod} className={buttonClasses({ variant: "outline" })}>
                    Tampilkan 7 hari terakhir
                  </button>
                )
              }
            />
          </Card>
        ) : (
          <>
            <section aria-label={`Indikator utama, ${activeText}`}>
              <StatKpiGrid kpis={kpis} periodLabel={activeShort} previousLabel={describePeriodShort(overview.previousPeriod)} />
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
              <CategoryBars
                categories={overview.categories}
                description={`Kunjungan per kategori · ${activeText}`}
                footer={
                  <p className="text-sm text-muted">
                    Total <span className="font-semibold text-ink tabular-nums">{formatNumber(kpis.visits.total)}</span> kunjungan
                  </p>
                }
                className="print:break-inside-avoid"
              />
              <DailyTrendCard
                id="pencarian-harian"
                title="Pencarian per hari"
                description={`Jumlah pencarian yang dikirim · ${activeText}`}
                daily={overview.searchesDaily}
                total={kpis.searches.total}
                unit="pencarian"
                className="print:break-inside-avoid"
              />
              <RatingDistributionCard
                ratings={overview.ratings}
                average={kpis.rating.average}
                reviewCount={kpis.rating.reviewCount}
                periodText={activeText}
                scopeText={DESTINATION_SCOPE_TEXT}
                className="print:break-inside-avoid"
              />
            </div>

            <div aria-busy={pagePending || undefined} className={cn("transition-opacity", pagePending && "opacity-60")}>
              <DestinationRanking
                result={ranking}
                printItems={printItems}
                routes={routes}
                periodText={activeText}
                hrefForPage={(page) => searchFor(active, page)}
                onNavigate={goToPage}
                onResetPeriod={isSamePeriod(active, defaultPeriod) ? undefined : resetPeriod}
              />
            </div>
          </>
        )}

        <DefinitionsNote summaryHref={routes.summary} />
      </div>
    </div>
  );
}
