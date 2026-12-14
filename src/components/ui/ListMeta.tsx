import { formatNumber } from "@/utils/format";

/**
 * Teks jumlah data di bawah tabel/list, mis.
 * "Menampilkan 1–4 dari 4 data · Halaman 1 dari 1".
 */
export default function ListMeta({
  page,
  pageSize,
  totalItems,
  totalPages,
}: {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}) {
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  return (
    <p className="text-xs text-muted sm:text-sm">
      Menampilkan {formatNumber(start)}–{formatNumber(end)} dari {formatNumber(totalItems)} data · Halaman {page} dari{" "}
      {totalPages}
    </p>
  );
}

/** Keterangan penutup paginasi saat sudah di halaman terakhir. */
export function NoNextPage() {
  return <p className="text-xs text-muted sm:text-sm">Tidak ada halaman berikutnya.</p>;
}
