import { formatNumber } from "@/utils/format";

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

export function NoNextPage() {
  return <p className="text-xs text-muted sm:text-sm">Tidak ada halaman berikutnya.</p>;
}
