import type { NextRequest } from "next/server";
import { buildStatisticsCsv, parseStatisticsParams, statisticsExportFileName } from "@/lib/admin-statistics";
import { getStatisticsReport } from "@/services/admin";
import { getWorkspaceSession } from "@/services/auth/workspace-session";

/**
 * Ekspor laporan Statistik & KPI untuk periode aktif.
 *   GET ?dari=2026-10-20&sampai=2026-10-26&format=csv   → unduhan CSV
 *   GET ?…&format=json                                   → laporan lengkap (tampilan cetak/PDF)
 * Data diambil lewat service layer yang sama dengan halaman.
 */
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const state = parseStatisticsParams(params);
  const format = params.format === "json" ? "json" : "csv";

  if (state.periodInvalid) {
    return Response.json({ message: "Periode tidak valid." }, { status: 400 });
  }
  if (state.simulate === "error") {
    return Response.json({ message: "Gagal membuat laporan (simulasi)." }, { status: 500 });
  }

  try {
    if (!(await getWorkspaceSession("admin"))) {
      return Response.json({ message: "Sesi berakhir. Silakan masuk kembali." }, { status: 401 });
    }
    const report = await getStatisticsReport(state.period);
    if (format === "json") {
      return Response.json(report, { headers: { "Cache-Control": "no-store" } });
    }
    return new Response(buildStatisticsCsv(report), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${statisticsExportFileName(report.overview.period, "csv")}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json({ message: "Gagal membuat laporan." }, { status: 502 });
  }
}
