import { cache } from "react";
import { AUDIT_ENTITY_LABELS, AUDIT_PAGE_SIZE, DEFAULT_AUDIT_RANGE, resolveAuditRange } from "@/lib/admin-audit-log";
import { CATEGORY_ATTRIBUTES } from "@/lib/category-attributes";
import { describeWeek } from "@/lib/opening-hours";
import { apiGet, countRows, getAllPages, getPage, mapPool, orNull, slicePage, type PageSlice } from "@/services/backend";
import type {
  AuditActionType,
  AuditActorSuggestion,
  AuditEntityType,
  AuditFieldChange,
  AuditLogDetail,
  AuditLogListResult,
  AuditLogQuery,
  AuditTarget,
  AuditValue,
  AuditValueFormat,
} from "@/types/admin";
import type { BackendAuditLog, BackendBusinessReview, BackendManagedDetail, BackendNamed, BackendPage, BackendUser } from "@/types/backend";
import { wibDate } from "@/utils/format";
import { getAllUsers } from "./accounts";
import { MANAGED_DESTINATIONS, getDestinationIndex } from "./destinations";

const AUDIT_LOGS = "/audit-logs";
const PAGE_LIMIT = 50;
/** Catatan terbaru yang diperiksa saat filter harus dikerjakan di sini (per jenis entitas). */
const MAX_SCAN_PAGES = 40;

/* ---------- Pemetaan entitas & aksi backend ---------- */

const ENTITY_TYPES: Record<AuditEntityType, string[]> = {
  DESTINATION: ["destination"],
  ACCOUNT: ["user"],
  BUSINESS: ["business", "business_product"],
  MASTER_DATA: ["category", "district", "facility", "setting"],
};
const SUBTYPES: Record<string, string> = {
  category: "Kategori",
  district: "Kecamatan",
  facility: "Fasilitas",
  setting: "Ambang keramaian",
  business_product: "Produk",
};
const entityOf = (type: string) =>
  (Object.keys(ENTITY_TYPES) as AuditEntityType[]).find((e) => ENTITY_TYPES[e].includes(type)) ?? "MASTER_DATA";

const ACTION_GROUPS: Record<string, AuditActionType> = {
  CREATE: "CREATE",
  DELETE: "DELETE",
  REVIEW: "VERIFY",
  ASSIGN_MANAGER: "ASSIGN",
  UNASSIGN_MANAGER: "ASSIGN",
};
/** Selain itu (UPDATE, RESTORE, ROLE_CHANGE, foto) termasuk "Ubah". */
const actionOf = (action: string) => ACTION_GROUPS[action] ?? "UPDATE";

const FIELDS: Record<string, { label: string; format?: AuditValueFormat }> = {
  name: { label: "Nama" },
  slug: { label: "Alamat halaman" },
  email: { label: "Surel" },
  role: { label: "Peran", format: "role" },
  is_active: { label: "Akun aktif", format: "boolean" },
  category_id: { label: "Kategori" },
  district_id: { label: "Kecamatan" },
  destination_id: { label: "Destinasi terkait" },
  manager_id: { label: "Pengelola" },
  description: { label: "Deskripsi", format: "longtext" },
  address: { label: "Alamat" },
  contact: { label: "Kontak" },
  open_hours: { label: "Jam buka" },
  price: { label: "Harga", format: "currency" },
  price_min: { label: "Harga minimum", format: "currency" },
  price_max: { label: "Harga maksimum", format: "currency" },
  facilities: { label: "Fasilitas", format: "list" },
  attributes: { label: "Atribut kategori", format: "list" },
  capacity: { label: "Kapasitas", format: "number" },
  lat: { label: "Lintang" },
  lng: { label: "Bujur" },
  deleted_at: { label: "Dihapus pada" },
  reject_reason: { label: "Alasan penolakan", format: "longtext" },
  photo_id: { label: "Nomor foto" },
  photo_url: { label: "Foto" },
  url: { label: "Berkas foto" },
  caption: { label: "Keterangan foto" },
  sort_order: { label: "Urutan" },
  sedang: { label: "Batas SEDANG", format: "percent" },
  ramai: { label: "Batas RAMAI", format: "percent" },
};

/* ---------- Nama untuk id yang muncul di catatan ---------- */

const namesOf = (path: string) =>
  cache(async () => new Map((await apiGet<BackendNamed[]>(path)).map((row) => [String(row.id), row.name])));
const categoryNames = namesOf("/categories");
const districtNames = namesOf("/districts");
const facilityNamesById = namesOf("/facilities");
const usersById = cache(async () => new Map((await getAllUsers()).map((u) => [u.id, u])));
const businessName = cache(async (id: string) => (await orNull(apiGet<BackendBusinessReview>(`/businesses/${id}`)))?.name);
const destinationName = cache(
  async (id: string) =>
    (await orNull(apiGet<BackendManagedDetail>(`${MANAGED_DESTINATIONS}/${id}`)))?.name ??
    (await getDestinationIndex(true)).get(id)?.name
);

async function currentName(type: string, id: string): Promise<string | undefined> {
  switch (type) {
    case "destination":
      return destinationName(id);
    case "user":
      return (await usersById()).get(id)?.name;
    case "business":
      return businessName(id);
    case "category":
      return (await categoryNames()).get(id);
    case "district":
      return (await districtNames()).get(id);
    case "facility":
      return (await facilityNamesById()).get(id);
    default:
      return undefined;
  }
}

/* ---------- Baris backend → catatan ---------- */

type Change = { old: unknown; new: unknown };

const readDiff = (log: BackendAuditLog): [string, Change][] =>
  Object.entries(log.diff ?? {}).map(([field, value]) => [
    field,
    value && typeof value === "object" && ("old" in value || "new" in value) ? (value as Change) : { old: null, new: value },
  ]);

const attributeLabel = (key: string) =>
  Object.values(CATEGORY_ATTRIBUTES).flat().find((f) => f.key === key)?.label ?? key;

async function toValue(field: string, value: unknown): Promise<AuditValue> {
  if (value === null || value === undefined) return null;
  const id = String(value);
  switch (field) {
    case "category_id":
      return (await categoryNames()).get(id) ?? id;
    case "district_id":
      return (await districtNames()).get(id) ?? id;
    case "manager_id":
      return (await usersById()).get(id)?.name ?? "Akun sudah dihapus";
    case "destination_id":
      return (await destinationName(id)) ?? "Destinasi sudah dihapus";
    case "sedang":
    case "ramai":
      return Math.round(Number(value) * 100);
    case "open_hours":
      return describeWeek(value as Record<string, unknown>) || JSON.stringify(value);
    case "attributes":
      return Object.entries(value as Record<string, unknown>).map(
        ([key, v]) => `${attributeLabel(key)}: ${typeof v === "boolean" ? (v ? "Ya" : "Tidak") : String(v)}`
      );
  }
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  return JSON.stringify(value);
}

function summarize(log: BackendAuditLog, changes: AuditFieldChange[]): string {
  const subject = (SUBTYPES[log.entity_type] ?? AUDIT_ENTITY_LABELS[entityOf(log.entity_type)]).toLowerCase();
  switch (log.action) {
    case "CREATE":
      return `Tambah ${subject}`;
    case "DELETE":
      return `Hapus ${subject}`;
    case "RESTORE":
      return `Pulihkan ${subject}`;
    case "ASSIGN_MANAGER":
      return "Tugaskan pengelola";
    case "UNASSIGN_MANAGER":
      return "Lepas pengelola";
    case "REVIEW":
      return changes.find((c) => c.field === "status")?.after === "REJECTED" ? "Tolak pengajuan" : "Setujui pengajuan";
    case "ADD_PHOTO":
      return "Tambah foto";
    case "UPDATE_PHOTO":
      return "Ubah foto";
    case "DELETE_PHOTO":
      return "Hapus foto";
  }
  const labels = changes.map((c) => (c.field === "is_active" ? "status akun" : c.label.toLowerCase()));
  if (labels.length === 0) return `Ubah ${subject}`;
  return labels.length <= 3 ? `Ubah ${labels.join(" & ")}` : `Ubah ${labels.length} data ${subject}`;
}

async function toLog(log: BackendAuditLog): Promise<AuditLogDetail> {
  const type = entityOf(log.entity_type);
  const changes = await Promise.all(
    readDiff(log).map(async ([field, change]): Promise<AuditFieldChange> => {
      const meta = field === "status" ? { label: "Status" } : (FIELDS[field] ?? { label: field });
      const format = field === "status" ? (type === "BUSINESS" ? "businessStatus" : "destinationStatus") : FIELDS[field]?.format;
      const [before, after] = await Promise.all([toValue(field, change.old), toValue(field, change.new)]);
      return { field, label: meta.label, before, after, format };
    })
  );
  const named = changes.find((c) => c.field === "name" || c.field === "email");
  const recordedName = named?.after ?? named?.before;
  const target: AuditTarget = {
    type,
    id: log.entity_id,
    name:
      (await currentName(log.entity_type, log.entity_id)) ??
      (typeof recordedName === "string" ? recordedName : undefined) ??
      SUBTYPES[log.entity_type] ??
      "Data sudah dihapus",
    subtype: SUBTYPES[log.entity_type],
  };
  const actor = log.actor_id ? (await usersById()).get(log.actor_id) : undefined;
  const reason = changes.find((c) => c.field === "reject_reason")?.after;
  const base = {
    id: String(log.id),
    occurredAt: log.created_at,
    target,
    action: actionOf(log.action),
    summary: summarize(log, changes),
    actor: { id: log.actor_id ?? "", name: log.actor_name ?? "Akun sudah dihapus", email: actor?.email, role: actor?.role },
    fieldCount: changes.length,
    note: typeof reason === "string" ? reason : undefined,
  };
  return log.action === "CREATE"
    ? { ...base, detailKind: "snapshot", fields: changes.map(({ field, label, after, format }) => ({ field, label, value: after, format })) }
    : { ...base, detailKind: "diff", changes };
}

/* ---------- Daftar ---------- */

/** Catatan terbaru sampai tanggal `from` untuk satu jenis entitas (backend mengurutkan terbaru dulu). */
async function scan(query: { entity_type?: string; entity_id?: string }, from?: string) {
  const rows: BackendAuditLog[] = [];
  for (let page = 1; page <= MAX_SCAN_PAGES; page++) {
    const res = await apiGet<BackendPage<BackendAuditLog>>(AUDIT_LOGS, { ...query, page, per_page: PAGE_LIMIT });
    rows.push(...res.data);
    const last = res.data[res.data.length - 1];
    if (!last || page * PAGE_LIMIT >= res.meta.total || (from && wibDate(last.created_at) < from))
      return { rows, truncated: false };
  }
  return { rows, truncated: true };
}

/**
 * Backend menyaring jenis entitas & id sasaran saja. Tanggal, kelompok aksi, dan nama pelaku
 * disaring di sini dari catatan terbaru.
 */
export async function getAuditLogs(query: AuditLogQuery = {}): Promise<AuditLogListResult> {
  const { range = DEFAULT_AUDIT_RANGE, entity = "ALL", action = "ALL", actor, targetId, page = 1, pageSize = AUDIT_PAGE_SIZE } = query;
  const today = wibDate(new Date());
  const { from, to } = resolveAuditRange(range, today);
  const types = entity === "ALL" ? [undefined] : ENTITY_TYPES[entity];
  const scopeTotal = await countRows(AUDIT_LOGS);

  let slice: PageSlice<BackendAuditLog>;
  let truncated = false;
  if (types.length === 1 && action === "ALL" && !actor && !from && !to) {
    slice = await getPage<BackendAuditLog>(AUDIT_LOGS, { entity_type: types[0], entity_id: targetId }, page, pageSize);
  } else {
    const [scans, users] = await Promise.all([
      Promise.all(types.map((entity_type) => scan({ entity_type, entity_id: targetId }, from))),
      actor ? usersById() : new Map<string, BackendUser>(),
    ]);
    truncated = scans.some((s) => s.truncated);
    const search = actor?.toLowerCase();
    const matchesActor = (log: BackendAuditLog) =>
      !search ||
      Boolean(log.actor_name?.toLowerCase().includes(search)) ||
      Boolean(log.actor_id && users.get(log.actor_id)?.email.toLowerCase().includes(search));
    const rows = scans
      .flatMap((s) => s.rows)
      .filter((log) => {
        const date = wibDate(log.created_at);
        return (!from || date >= from) && (!to || date <= to) && (action === "ALL" || actionOf(log.action) === action) && matchesActor(log);
      })
      .sort((a, b) => b.id - a.id);
    slice = slicePage(rows, page, pageSize);
  }

  const items = await mapPool(slice.items, toLog);
  const oldest = !from && scopeTotal > 0 ? await getPage<BackendAuditLog>(AUDIT_LOGS, {}, scopeTotal, 1) : null;
  return {
    ...slice,
    items,
    truncated: truncated || undefined,
    range: { preset: range.preset, from: from ?? (oldest?.items[0] ? wibDate(oldest.items[0].created_at) : today), to: to ?? today },
    today,
    scopeTotal,
    target: targetId ? (items[0]?.target ?? (await targetOf(entity, targetId))) : undefined,
  };
}

/** Nama sasaran untuk chip filter saat tidak ada catatan yang cocok. */
async function targetOf(entity: AuditEntityType | "ALL", id: string): Promise<AuditTarget | undefined> {
  if (entity === "ALL" || entity === "MASTER_DATA") return undefined;
  const name = await currentName(ENTITY_TYPES[entity][0], id);
  return name ? { type: entity, id, name } : undefined;
}

/** Backend tidak punya endpoint satu catatan, jadi dicari dari catatan terbaru. */
export async function getAuditLogDetail(id: string): Promise<AuditLogDetail | null> {
  const wanted = Number(id);
  for (let page = 1; page <= MAX_SCAN_PAGES; page++) {
    const res = await apiGet<BackendPage<BackendAuditLog>>(AUDIT_LOGS, { page, per_page: PAGE_LIMIT });
    const found = res.data.find((log) => log.id === wanted);
    if (found) return toLog(found);
    const last = res.data[res.data.length - 1];
    if (!last || last.id < wanted || page * PAGE_LIMIT >= res.meta.total) return null;
  }
  return null;
}

export async function getAuditActorSuggestions(): Promise<AuditActorSuggestion[]> {
  const [admins, managers] = await Promise.all([
    getAllPages<BackendUser>("/users", { role: "ADMIN" }),
    getAllPages<BackendUser>("/users", { role: "PENGELOLA" }),
  ]);
  return [...admins, ...managers].map(({ id, name, email, role }) => ({ id, name, email, role }));
}
