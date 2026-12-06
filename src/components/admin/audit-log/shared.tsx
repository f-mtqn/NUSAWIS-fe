import type { ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/components/admin/shell/AdminIcon";
import { BUSINESS_STATUS_META, DESTINATION_STATUS_META } from "@/components/admin/status";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from "@/lib/admin-audit-log";
import { ACCOUNT_PARAMS } from "@/lib/admin-accounts";
import { BUSINESS_PARAMS } from "@/lib/admin-business-verification";
import { DESTINATION_PARAMS } from "@/lib/admin-destinations";
import { MASTER_DATA_PARAMS } from "@/lib/admin-master-data";
import type {
  AuditActionType,
  AuditEntityType,
  AuditLogListItem,
  AuditSource,
  AuditTarget,
  AuditValue,
  AuditValueFormat,
  BusinessSubmissionStatus,
  DestinationStatus,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";
import { cn } from "@/utils/cn";
import { formatDateShort, formatNumber, formatTimeWib } from "@/utils/format";
import type { AuditLogRoutes } from "./types";

/* ---------- Tampilan entitas & aksi ---------- */

export const ENTITY_ICONS: Record<AuditEntityType, AdminIconName> = {
  DESTINATION: "map",
  ACCOUNT: "user",
  BUSINESS: "store",
  MASTER_DATA: "table",
};

const ACTION_TONES: Record<AuditActionType, BadgeTone> = {
  CREATE: "success",
  UPDATE: "primary",
  VERIFY: "warning",
  ASSIGN: "neutral",
};

export const SOURCE_LABELS: Record<AuditSource, string> = {
  ADMIN_PANEL: "Panel admin",
  PENGELOLA_PANEL: "Panel pengelola",
  PUBLIC_SITE: "Situs utama",
};

/** "Usaha" dengan ikon; tanpa warna agar aksi tetap paling menonjol. */
export function EntityBadge({ type, className }: { type: AuditEntityType; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-muted", className)}>
      <AdminIcon name={ENTITY_ICONS[type]} className="h-3.5 w-3.5 shrink-0" />
      {AUDIT_ENTITY_LABELS[type]}
    </span>
  );
}

export function ActionBadge({ action, className }: { action: AuditActionType; className?: string }) {
  return <StatusBadge label={AUDIT_ACTION_LABELS[action]} tone={ACTION_TONES[action]} className={className} />;
}

export function RoleTag({ role, className }: { role: UserRole; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-px text-[0.6875rem] font-semibold tracking-wide",
        role === "ADMIN" ? "bg-primary-soft text-primary-strong" : role === "PENGELOLA" ? "bg-slate-100 text-slate-700" : "bg-surface text-muted ring-1 ring-inset ring-slate-200",
        className
      )}
    >
      {role}
    </span>
  );
}

/** "Usaha · Kedai Seroja" untuk label aksesibel */
export const targetLabel = (target: AuditTarget) =>
  `${target.subtype ?? AUDIT_ENTITY_LABELS[target.type]} · ${target.name}`;

export const detailActionLabel = (item: Pick<AuditLogListItem, "detailKind">) =>
  item.detailKind === "diff" ? "Lihat perubahan" : "Lihat rincian";

/** Waktu dua baris seperti desain: "26 Okt 2026" / "10.15" */
export function WibTime({ value, className }: { value: string; className?: string }) {
  return (
    <time dateTime={value} className={cn("block tabular-nums", className)}>
      <span className="block text-ink">{formatDateShort(value)}</span>
      <span className="block text-xs text-muted">
        {formatTimeWib(value)}
        <span className="sr-only"> WIB</span>
      </span>
    </time>
  );
}

/** Tautan ke data sasaran di modul admin lain (null bila tidak ada halaman tujuan). */
export function auditTargetHref(target: AuditTarget, routes: AuditLogRoutes): string | null {
  const id = encodeURIComponent(target.id);
  switch (target.type) {
    case "DESTINATION":
      return `${routes.destinations}?${DESTINATION_PARAMS.detail}=${id}`;
    case "ACCOUNT":
      return `${routes.accounts}?${ACCOUNT_PARAMS.view}=${id}`;
    case "BUSINESS":
      return `${routes.businessVerification}?${BUSINESS_PARAMS.review}=${id}`;
    case "MASTER_DATA": {
      const tab = { Kategori: "kategori", Kecamatan: "kecamatan", Fasilitas: "fasilitas", "Ambang keramaian": "ambang" }[
        target.subtype ?? ""
      ];
      return tab ? `${routes.masterData}?${MASTER_DATA_PARAMS.tab}=${tab}` : routes.masterData;
    }
  }
}

export const TARGET_LINK_LABELS: Record<AuditEntityType, string> = {
  DESTINATION: "Buka destinasi",
  ACCOUNT: "Buka akun",
  BUSINESS: "Buka pengajuan",
  MASTER_DATA: "Buka data dasar",
};

/* ---------- Nilai catatan ---------- */

export const isEmptyValue = (value: AuditValue) =>
  value === null || value === "" || (Array.isArray(value) && value.length === 0);

/** Teks nilai (tanpa elemen), untuk daftar & pembaca layar */
export function formatAuditValue(value: AuditValue, format: AuditValueFormat = "text"): string {
  if (value === null || isEmptyValue(value)) return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (typeof value === "number") {
    if (format === "currency") return `Rp${formatNumber(value)}`;
    if (format === "percent") return `${formatNumber(value)}%`;
    return formatNumber(value);
  }
  return value;
}

/** Nilai tunggal (bukan daftar) dengan badge untuk status/peran */
export function AuditScalar({ value, format }: { value: AuditValue; format?: AuditValueFormat }) {
  if (isEmptyValue(value)) {
    return (
      <span className="text-muted">
        <span aria-hidden="true">—</span>
        <span className="sr-only">kosong</span>
      </span>
    );
  }
  if (format === "destinationStatus" && typeof value === "string" && value in DESTINATION_STATUS_META) {
    const meta = DESTINATION_STATUS_META[value as DestinationStatus];
    return <StatusBadge label={meta.label} tone={meta.tone} />;
  }
  if (format === "businessStatus" && typeof value === "string" && value in BUSINESS_STATUS_META) {
    const meta = BUSINESS_STATUS_META[value as BusinessSubmissionStatus];
    return <StatusBadge label={meta.label} tone={meta.tone} />;
  }
  if (format === "role" && (value === "ADMIN" || value === "PENGELOLA" || value === "USER")) {
    return <RoleTag role={value} className="text-xs" />;
  }
  return (
    <span className={cn("break-words", format === "longtext" && "whitespace-pre-line")}>{formatAuditValue(value, format)}</span>
  );
}

/* ---------- Pemberitahuan halaman ---------- */

/** Banner hanya-baca (desain). */
export function ReadOnlyNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-primary-muted bg-primary-soft px-4 py-3.5 text-sm text-primary-strong sm:px-5"
    >
      <AdminIcon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong className="font-semibold">Audit Log bersifat hanya-baca.</strong> Tidak ada aksi mengedit atau menghapus catatan.
      </p>
    </div>
  );
}

/** Catatan di bagian bawah halaman (desain). */
export function AuditHelperNote() {
  return (
    <aside
      aria-label="Catatan riwayat"
      className="flex items-start gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-3.5 text-sm text-slate-700 sm:px-5"
    >
      <AdminIcon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p>
        Waktu ditampilkan dalam WIB. Buka &ldquo;Lihat perubahan&rdquo; untuk membandingkan nilai Sebelum dan Sesudah tanpa
        mengubah data.
      </p>
    </aside>
  );
}

/** Baris label kecil + isi untuk metadata panel */
export function MetaRow({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{children}</dd>
    </div>
  );
}
