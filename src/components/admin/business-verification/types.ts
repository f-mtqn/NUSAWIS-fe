import type { BusinessDecisionInput, BusinessDecisionResult } from "@/types/admin";

/** Server Action yang disuntikkan halaman; komponen tidak tahu implementasinya. */
export type DecideSubmission = (request: { id: string; input: BusinessDecisionInput }) => Promise<BusinessDecisionResult>;

export interface BusinessVerificationRoutes {
  /*
   * Kosong = area ini tidak punya halamannya (Pengelola), jadi tautannya tidak ditampilkan.
   */
  /** Kelola Akun & Peran; akun dibuka lewat ?lihat=<id> */
  accounts?: string;
  /** Kelola Destinasi; destinasi dibuka lewat ?tinjau=<id> */
  destinations?: string;
  /** Riwayat Perubahan; panel tinjau menautkan ?entitas=usaha&target=<id> */
  history?: string;
}

export type VerificationFeedback = {
  tone: "success" | "error";
  text: string;
  action?: { label: string; href: string };
};
