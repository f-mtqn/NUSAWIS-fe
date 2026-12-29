/** Rute tujuan dari halaman Statistik & KPI (dikirim dari server sebagai string). */
export interface StatisticsRoutes {
  /** Kelola Destinasi; destinasi dibuka lewat ?tinjau=<id> */
  destinations: string;
  /** Ringkasan (definisi angka periode sama) */
  summary: string;
  /** Route handler ekspor: ?hari&format=csv|json */
  export: string;
}

/** Status ekspor yang sedang/baru berjalan */
export type ExportState =
  | { kind: "idle" }
  | { kind: "working"; format: "csv" | "pdf" }
  | { kind: "done"; format: "csv" | "pdf"; text: string }
  | { kind: "failed"; format: "csv" | "pdf"; text: string };
