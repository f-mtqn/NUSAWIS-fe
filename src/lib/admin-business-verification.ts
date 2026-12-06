/**
 * Logika murni Verifikasi Usaha: parameter URL, pemeriksaan sebelum memutus, dan
 * validasi alasan penolakan (dipakai klien DAN Server Action). Tanpa React / sumber data.
 *
 *   ?q=kedai&destinasi=dst-001&status=pending&pemilik=akn-0001&halaman=2&tinjau=usa-112
 */
import type {
  BusinessDecisionInput,
  BusinessReviewCheckId,
  BusinessStatusFilter,
  BusinessSubmissionQuery,
  BusinessSubmissionStatus,
} from "@/types/admin";

/* ---------- URL ---------- */

export const BUSINESS_PARAMS = {
  search: "q",
  destination: "destinasi",
  status: "status",
  owner: "pemilik",
  page: "halaman",
  /** Buka panel tinjau pengajuan */
  review: "tinjau",
  simulate: "simulate",
} as const;

/** Desain: "Menampilkan 1–5 dari 44 data · Halaman 1 dari 9" */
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
  /** id pengajuan yang dibuka di panel tinjau */
  reviewId?: string;
  simulate?: string;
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
    simulate: first(params[BUSINESS_PARAMS.simulate]) || undefined,
  };
}

/** Query string ("?..." atau ""); nilai bawaan tidak ditulis. */
export function buildBusinessSearch(state: { query: BusinessSubmissionQuery; reviewId?: string; simulate?: string }) {
  const { query } = state;
  const sp = new URLSearchParams();
  if (query.search) sp.set(BUSINESS_PARAMS.search, query.search);
  if (query.destinationId) sp.set(BUSINESS_PARAMS.destination, query.destinationId);
  if (query.status && query.status !== "ALL") sp.set(BUSINESS_PARAMS.status, STATUS_SLUGS[query.status]);
  if (query.ownerId) sp.set(BUSINESS_PARAMS.owner, query.ownerId);
  if (query.page && query.page > 1) sp.set(BUSINESS_PARAMS.page, String(query.page));
  if (state.reviewId) sp.set(BUSINESS_PARAMS.review, state.reviewId);
  if (state.simulate) sp.set(BUSINESS_PARAMS.simulate, state.simulate);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/** Ada filter selain status/halaman */
export const hasBusinessFieldFilters = (q: BusinessSubmissionQuery) => Boolean(q.search || q.destinationId || q.ownerId);

export const businessFilterKey = (q: BusinessSubmissionQuery) =>
  [q.search ?? "", q.destinationId ?? "", q.ownerId ?? "", q.status ?? "ALL"].join("|");

export const matchesBusinessStatus = (status: BusinessSubmissionStatus, filter: BusinessStatusFilter = "ALL") =>
  filter === "ALL" || status === filter;

/* ---------- Pemeriksaan sebelum memutus ---------- */

/** Urutan mengikuti catatan desain: identitas, alamat, foto, relasi destinasi. */
export const REVIEW_CHECKLIST: { id: BusinessReviewCheckId; label: string; hint: string }[] = [
  { id: "identitas", label: "Identitas pemilik sesuai", hint: "Nama dan nomor identitas cocok dengan akun pemilik." },
  { id: "alamat", label: "Alamat usaha jelas", hint: "Alamat lengkap dan berada di area destinasi terkait." },
  { id: "foto", label: "Foto usaha layak", hint: "Foto jelas, terbaru, dan menunjukkan usaha yang diajukan." },
  { id: "relasi", label: "Relasi destinasi benar", hint: "Usaha memang melayani pengunjung destinasi tersebut." },
];

export const REVIEW_CHECK_IDS = REVIEW_CHECKLIST.map((c) => c.id);

export const isChecklistComplete = (checked: Iterable<BusinessReviewCheckId>) => {
  const set = new Set(checked);
  return REVIEW_CHECK_IDS.every((id) => set.has(id));
};

/* ---------- Alasan penolakan ---------- */

export const REJECTION_REASON_MIN = 15;
export const REJECTION_REASON_MAX = 500;

/** Contoh alasan yang bisa disisipkan (tetap bisa disunting). */
export const REJECTION_TEMPLATES: { label: string; text: string }[] = [
  { label: "Identitas tidak sesuai", text: "Nama pada identitas tidak sesuai dengan nama akun pemilik." },
  { label: "Alamat di luar destinasi", text: "Alamat usaha tidak berada di area destinasi terkait." },
  { label: "Foto tidak jelas", text: "Foto usaha buram atau tidak menunjukkan usaha yang diajukan." },
  { label: "Data belum lengkap", text: "Data usaha belum lengkap; lengkapi deskripsi dan kontak usaha." },
];

/** Pesan error alasan penolakan (undefined = valid). */
export function validateRejectionReason(raw: string): string | undefined {
  const reason = raw.trim();
  if (!reason) return "Alasan penolakan wajib diisi.";
  if (reason.length < REJECTION_REASON_MIN)
    return `Alasan terlalu singkat. Tulis minimal ${REJECTION_REASON_MIN} karakter agar pemilik tahu yang harus diperbaiki.`;
  if (reason.length > REJECTION_REASON_MAX) return `Alasan maksimal ${REJECTION_REASON_MAX} karakter.`;
  return undefined;
}

/* ---------- Validasi input Server Action ---------- */

export const isSubmissionId = (id: unknown): id is string => typeof id === "string" && /^usa-\d{3,5}$/.test(id);

/**
 * Bentuk ulang payload keputusan dari klien. Mengembalikan pesan error bila tidak valid.
 * Persetujuan wajib menyertakan keempat pemeriksaan; penolakan wajib beralasan.
 */
export function coerceDecisionInput(
  raw: unknown
): { ok: true; input: BusinessDecisionInput } | { ok: false; message: string; field?: "reason" | "checklist" } {
  if (typeof raw !== "object" || raw === null) return { ok: false, message: "Keputusan tidak valid." };
  const value = raw as Record<string, unknown>;

  if (value.decision === "APPROVED") {
    const list = Array.isArray(value.checklist) ? value.checklist : [];
    const checklist = REVIEW_CHECK_IDS.filter((id) => list.includes(id));
    if (!isChecklistComplete(checklist)) {
      return { ok: false, field: "checklist", message: "Lengkapi keempat pemeriksaan sebelum menyetujui." };
    }
    return { ok: true, input: { decision: "APPROVED", checklist } };
  }

  if (value.decision === "REJECTED") {
    const reason = typeof value.reason === "string" ? value.reason.trim() : "";
    const error = validateRejectionReason(reason);
    if (error) return { ok: false, field: "reason", message: error };
    return { ok: true, input: { decision: "REJECTED", reason } };
  }

  return { ok: false, message: "Keputusan tidak dikenal." };
}
