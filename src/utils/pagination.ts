/** Nomor halaman dengan elipsis: 1 … 4 5 6 … 12 */
export function pageWindow(page: number, totalPages: number, siblings = 1): (number | "gap")[] {
  const pages = new Set([1, totalPages]);
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= totalPages) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => {
    const prev = sorted[i - 1];
    if (prev === undefined || p - prev === 1) return [p];
    // Celah satu nomor ditampilkan langsung, bukan elipsis
    return p - prev === 2 ? [p - 1, p] : (["gap", p] as const);
  });
}
