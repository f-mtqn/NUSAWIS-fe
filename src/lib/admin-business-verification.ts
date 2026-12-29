import type {
  BusinessDecisionInput,
  BusinessReviewCheckId,
  BusinessStatusFilter,
  BusinessSubmissionQuery,
  BusinessSubmissionStatus,
} from "@/types/admin";
import { isUuid } from "@/utils/uuid";

/* ---------- URL ---------- */

export const BUSINESS_PARAMS = {
  search: "q",
  destination: "destinasi",
  status: "status",
  owner: "pemilik",
  page: "halaman",
  review: "tinjau",
} as const;

export const BUSINESS_PAGE_SIZE = 5;
const MAX_SEARCH_LENGTH = 100;

export const BUSINESS_STATUS_ORDER: BusinessSubmissionStatus[] = ["PENDING", "APPROVED", "REJECTED"];

const STATUS_SLUGS: Record<BusinessSubmissionStatus, string> = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

export interface BusinessPageState {
  query: Required<Pick<BusinessSubmissionQuery, "status" | "page" | "pageSize">> &
    Pick<BusinessSubmissionQuery, "search" | "destinationId" | "ownerId">;
  reviewId?: string;
}

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseBusinessParams(params: RawParams): BusinessPageState {
  const page = Number.parseInt(first(params[BUSINESS_PARAMS.page]) ?? "", 10);
  const statusSlug = first(params[BUSINESS_PARAMS.status])?.toLowerCase();
  const id = (key: string) => first(params[key])?.trim().slice(0, 64) || undefined;
  return {
    query: {
      search: first(params[BUSINESS_PARAMS.search])?.trim().slice(0, MAX_SEARCH_LENGTH) || undefined,
      destinationId: id(BUSINESS_PARAMS.destination),
      ownerId: id(BUSINESS_PARAMS.owner),
      status: BUSINESS_STATUS_ORDER.find((s) => STATUS_SLUGS[s] === statusSlug) ?? "ALL",
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: BUSINESS_PAGE_SIZE,
    },
    reviewId: id(BUSINESS_PARAMS.review),
  };
}

export function buildBusinessSearch(state: { query: BusinessSubmissionQuery; reviewId?: string }) {
  const { query } = state;
  const sp = new URLSearchParams();
  if (query.search) sp.set(BUSINESS_PARAMS.search, query.search);
  if (query.destinationId) sp.set(BUSINESS_PARAMS.destination, query.destinationId);
  if (query.status && query.status !== "ALL") sp.set(BUSINESS_PARAMS.status, STATUS_SLUGS[query.status]);
  if (query.ownerId) sp.set(BUSINESS_PARAMS.owner, query.ownerId);
  if (query.page && query.page > 1) sp.set(BUSINESS_PARAMS.page, String(query.page));
  if (state.reviewId) sp.set(BUSINESS_PARAMS.review, state.reviewId);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const hasBusinessFieldFilters = (q: BusinessSubmissionQuery) => Boolean(q.search || q.destinationId || q.ownerId);

export const businessFilterKey = (q: BusinessSubmissionQuery) =>
  [q.search ?? "", q.destinationId ?? "", q.ownerId ?? "", q.status ?? "ALL"].join("|");

export const matchesBusinessStatus = (status: BusinessSubmissionStatus, filter: BusinessStatusFilter = "ALL") =>
  filter === "ALL" || status === filter;

/* ---------- Pemeriksaan sebelum memutus ---------- */

export const REVIEW_CHECKLIST: { id: BusinessReviewCheckId; label: string; hint: string }[] = [
  { id: "pemilik", label: "Pemilik dapat dikenali", hint: "Nama dan surel akun pemilik wajar untuk usaha ini." },
  { id: "alamat", label: "Alamat usaha jelas", hint: "Alamat lengkap dan berada di wilayah Kabupaten ABC." },
  { id: "kontak", label: "Kontak dapat dihubungi", hint: "Nomor telepon usaha terisi dan formatnya benar." },
  { id: "deskripsi", label: "Usaha sesuai kategori", hint: "Nama dan deskripsi cocok dengan kategori yang dipilih." },
];

export const REVIEW_CHECK_IDS = REVIEW_CHECKLIST.map((c) => c.id);

export const isChecklistComplete = (checked: Iterable<BusinessReviewCheckId>) => {
  const set = new Set(checked);
  return REVIEW_CHECK_IDS.every((id) => set.has(id));
};

/* ---------- Alasan penolakan ---------- */

export const REJECTION_REASON_MIN = 5;
export const REJECTION_REASON_MAX = 500;

export const REJECTION_TEMPLATES: { label: string; text: string }[] = [
  { label: "Alamat tidak jelas", text: "Alamat usaha belum lengkap atau tidak dapat ditemukan." },
  { label: "Kontak tidak valid", text: "Nomor kontak usaha tidak dapat dihubungi." },
  { label: "Kategori tidak sesuai", text: "Kategori yang dipilih tidak sesuai dengan jenis usaha." },
  { label: "Data belum lengkap", text: "Data usaha belum lengkap; lengkapi deskripsi dan kontak usaha." },
];

export function validateRejectionReason(raw: string): string | undefined {
  const reason = raw.trim();
  if (!reason) return "Alasan penolakan wajib diisi.";
  if (reason.length < REJECTION_REASON_MIN)
    return `Alasan terlalu singkat. Tulis minimal ${REJECTION_REASON_MIN} karakter agar pemilik tahu yang harus diperbaiki.`;
  if (reason.length > REJECTION_REASON_MAX) return `Alasan maksimal ${REJECTION_REASON_MAX} karakter.`;
  return undefined;
}

/* ---------- Validasi input Server Action ---------- */

export const isSubmissionId = isUuid;

export function coerceDecisionInput(
  raw: unknown
): { ok: true; input: BusinessDecisionInput } | { ok: false; message: string; field?: "reason" | "destination" } {
  if (typeof raw !== "object" || raw === null) return { ok: false, message: "Keputusan tidak valid." };
  const value = raw as Record<string, unknown>;

  if (value.decision === "APPROVED") {
    const { destinationId } = value;
    if (destinationId === undefined || destinationId === "") return { ok: true, input: { decision: "APPROVED" } };
    if (!isUuid(destinationId)) return { ok: false, field: "destination", message: "Destinasi yang dipilih tidak valid." };
    return { ok: true, input: { decision: "APPROVED", destinationId } };
  }

  if (value.decision === "REJECTED") {
    const reason = typeof value.reason === "string" ? value.reason.trim() : "";
    const error = validateRejectionReason(reason);
    if (error) return { ok: false, field: "reason", message: error };
    return { ok: true, input: { decision: "REJECTED", reason } };
  }

  return { ok: false, message: "Keputusan tidak dikenal." };
}
