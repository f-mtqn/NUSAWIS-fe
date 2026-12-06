import { formatDateTimeWib } from "@/utils/format";

/**
 * Kop laporan yang HANYA tampil saat cetak / simpan PDF: judul, periode, cakupan,
 * dan waktu pembaruan data (shell admin & kontrol disembunyikan lewat print:hidden).
 */
export default function PrintReportHeader({
  periodText,
  scopeText,
  updatedAt,
}: {
  periodText: string;
  scopeText: string;
  updatedAt: string;
}) {
  return (
    <div className="hidden border-b-2 border-ink pb-3 print:block">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">NUSAWIS · Laporan Admin</p>
      <p className="mt-1 text-2xl font-semibold text-ink">Statistik &amp; KPI — {periodText}</p>
      <dl className="mt-2 grid grid-cols-3 gap-3 text-xs">
        <div>
          <dt className="text-muted">Periode</dt>
          <dd className="font-medium text-ink">{periodText}</dd>
        </div>
        <div>
          <dt className="text-muted">Cakupan</dt>
          <dd className="font-medium text-ink">{scopeText}</dd>
        </div>
        <div>
          <dt className="text-muted">Data diperbarui</dt>
          <dd className="font-medium text-ink">{formatDateTimeWib(updatedAt)}</dd>
        </div>
      </dl>
    </div>
  );
}
