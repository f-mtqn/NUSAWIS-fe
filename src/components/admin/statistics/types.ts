export interface StatisticsRoutes {
  destinations: string;
  summary: string;
  export: string;
}

export type ExportState =
  | { kind: "idle" }
  | { kind: "working"; format: "csv" | "pdf" }
  | { kind: "done"; format: "csv" | "pdf"; text: string }
  | { kind: "failed"; format: "csv" | "pdf"; text: string };
