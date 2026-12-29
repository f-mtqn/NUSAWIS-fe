import { DESTINATION_PAGE_SIZE, matchesStatusFilter } from "@/lib/admin-destinations";
import { DESTINATION_PHOTO_RULES, REGION_BOUNDS, WEEKDAY_OPTIONS, WEEKDAYS } from "@/lib/admin-destination-form";
import { CATEGORY_ATTRIBUTES, toAttributeInputs, toAttributeValues } from "@/lib/category-attributes";
import { describeWeek, toOpenHoursPayload, toSchedule } from "@/lib/opening-hours";
import { ApiError } from "@/services/api";
import {
  BACKEND_MAX_PAGE_SIZE,
  apiGet,
  apiSend,
  countRows,
  getAllPages,
  getPage,
  mapPool,
  orNull,
  slicePage,
  toOption,
} from "@/services/backend";
import { changedFields, sameSchedule } from "@/services/destination-changes";
import type {
  BulkStatusUpdateInput,
  BulkStatusUpdateResult,
  DestinationDetail,
  DestinationFilterOptions,
  DestinationFormInput,
  DestinationFormOptions,
  DestinationListItem,
  DestinationListQuery,
  DestinationListResult,
  DestinationStatus,
  DuplicateCandidate,
  ReferenceOption,
} from "@/types/admin";
import type {
  BackendCategoryCount,
  BackendDistrictCount,
  BackendManagedDetail,
  BackendManagedItem,
  BackendNamed,
  BackendPage,
  BackendPhoto,
} from "@/types/backend";

export const MANAGED_DESTINATIONS = "/dashboard/destinations";
const managedDestination = (id: string) => `${MANAGED_DESTINATIONS}/${encodeURIComponent(id)}`;
const destination = (id: string) => `/destinations/${encodeURIComponent(id)}`;

export const toDestinationItem = (d: BackendManagedItem): DestinationListItem => ({
  id: d.id,
  name: d.name,
  slug: d.slug,
  category: toOption(d.category),
  district: toOption(d.district),
  status: d.status,
  crowd: { currentVisitors: d.crowd.current_visitors, capacity: d.crowd.capacity, level: d.crowd.level },
  isDeleted: d.deleted_at !== null,
});

/* ---------- Daftar ---------- */

/**
 * Backend menyaring nama & satu status. Filter kategori, kecamatan, dan "belum terbit"
 * dikerjakan di sini dari seluruh daftar.
 */
export async function getDestinations(query: DestinationListQuery = {}): Promise<DestinationListResult> {
  const { search: q, categoryId, districtId, status = "ALL", page = 1, pageSize = DESTINATION_PAGE_SIZE } = query;
  const count = (s?: DestinationStatus) => countRows(MANAGED_DESTINATIONS, { q, status: s });

  if (!categoryId && !districtId && status !== "UNPUBLISHED") {
    const [slice, ALL, DRAFT, VERIFIED, PUBLISHED, scopeTotal] = await Promise.all([
      getPage<BackendManagedItem>(MANAGED_DESTINATIONS, { q, status: status === "ALL" ? undefined : status }, page, pageSize),
      count(),
      count("DRAFT"),
      count("VERIFIED"),
      count("PUBLISHED"),
      q ? countRows(MANAGED_DESTINATIONS) : undefined,
    ]);
    return {
      ...slice,
      items: slice.items.map(toDestinationItem),
      statusCounts: { ALL, DRAFT, VERIFIED, PUBLISHED },
      scopeTotal: scopeTotal ?? ALL,
    };
  }

  const [all, scopeTotal] = await Promise.all([
    getAllPages<BackendManagedItem>(MANAGED_DESTINATIONS, { q }),
    countRows(MANAGED_DESTINATIONS),
  ]);
  const rows = all
    .map(toDestinationItem)
    .filter((d) => (!categoryId || d.category.id === categoryId) && (!districtId || d.district.id === districtId));
  const total = (s: DestinationStatus) => rows.filter((d) => d.status === s).length;
  return {
    ...slicePage(rows.filter((d) => matchesStatusFilter(d.status, status)), page, pageSize),
    statusCounts: { ALL: rows.length, DRAFT: total("DRAFT"), VERIFIED: total("VERIFIED"), PUBLISHED: total("PUBLISHED") },
    scopeTotal,
  };
}

export const getDestinationTotal = () => countRows(MANAGED_DESTINATIONS);

export async function getDestinationFilterOptions(): Promise<DestinationFilterOptions> {
  const [categories, districts] = await Promise.all([
    apiGet<BackendCategoryCount[]>("/categories"),
    apiGet<BackendDistrictCount[]>("/districts"),
  ]);
  return { categories: categories.map(toOption), districts: districts.map(toOption) };
}

export async function getDestinationById(id: string): Promise<DestinationListItem | null> {
  const detail = await orNull(apiGet<BackendManagedDetail>(managedDestination(id)));
  return detail && toDestinationItem({ ...detail, crowd: detail.crowd_today });
}

/** Ubah status satu per satu (backend tidak punya endpoint massal); yang gagal dilaporkan. */
export async function updateDestinationStatuses({ ids, status }: BulkStatusUpdateInput): Promise<BulkStatusUpdateResult> {
  let firstError: unknown;
  const succeeded = await mapPool(ids, async (id) => {
    try {
      await apiSend(destination(id), "PATCH", { status });
      return true;
    } catch (error) {
      firstError ??= error;
      return false;
    }
  });
  const updatedIds = ids.filter((_, i) => succeeded[i]);
  if (updatedIds.length === 0) throw firstError;
  return { updatedIds, failedIds: ids.filter((_, i) => !succeeded[i]) };
}

/** Soft delete: hilang dari situs publik & daftar, rating dan riwayatnya tetap ada. */
export async function deleteDestination(id: string): Promise<void> {
  await apiSend(destination(id), "DELETE");
}

/** Statusnya DRAFT setelah dipulihkan. */
export async function restoreDestination(id: string): Promise<void> {
  await apiSend(`${destination(id)}/restore`, "POST");
}

/** Yang sudah dihapus selalu berstatus DRAFT, jadi cukup status itu yang diambil. */
export async function getDeletedDestinations(): Promise<DestinationListItem[]> {
  const rows = await getAllPages<BackendManagedItem>(MANAGED_DESTINATIONS, { status: "DRAFT", include_deleted: true });
  return rows.filter((d) => d.deleted_at !== null).map(toDestinationItem);
}

/* ---------- Form Destinasi ---------- */

/** Pilihan form. Fasilitas yang sudah dipakai destinasi `editId` selalu ikut agar tidak hilang saat disimpan. */
export async function getDestinationFormOptions(editId?: string): Promise<DestinationFormOptions> {
  const [categories, districts, facilities, current] = await Promise.all([
    apiGet<BackendCategoryCount[]>("/categories"),
    apiGet<BackendDistrictCount[]>("/districts"),
    apiGet<BackendNamed[]>("/facilities"),
    editId ? orNull(apiGet<BackendManagedDetail>(managedDestination(editId))) : null,
  ]);
  const names = new Set([...facilities.map((f) => f.name), ...(current?.facilities ?? [])]);
  return {
    categories: categories.map(toOption),
    districts: districts.map(toOption),
    facilities: [...names].sort((a, b) => a.localeCompare(b, "id")).map((name) => ({ id: name, name })),
    weekdays: WEEKDAY_OPTIONS,
    categoryAttributes: Object.fromEntries(categories.map((c) => [String(c.id), CATEGORY_ATTRIBUTES[c.slug] ?? []])),
    regionBounds: REGION_BOUNDS,
    photoRules: DESTINATION_PHOTO_RULES,
  };
}

/** Detail lengkap untuk mode ubah; null bila tidak ditemukan. */
export async function getDestinationDetail(id: string): Promise<DestinationDetail | null> {
  const d = await orNull(apiGet<BackendManagedDetail>(managedDestination(id)));
  if (!d) return null;
  const photos = await apiGet<BackendPhoto[]>(`${destination(id)}/photos`);
  const schedule = toSchedule(d.open_hours);
  return {
    id: d.id,
    name: d.name,
    slug: d.slug,
    category: toOption(d.category),
    district: toOption(d.district),
    status: d.status,
    isDeleted: d.deleted_at !== null,
    address: d.address,
    updatedAt: d.updated_at,
    description: d.description ?? "",
    location: d.lat !== null && d.lng !== null ? { lat: d.lat, lng: d.lng } : null,
    price: { min: d.price_min, max: d.price_max },
    operatingDays: schedule ? schedule.days.map((i) => WEEKDAYS[i]) : [],
    hours: schedule && { open: schedule.open, close: schedule.close },
    variedHours: schedule?.varied ? describeWeek(d.open_hours) : undefined,
    capacity: d.capacity,
    facilityIds: d.facilities ?? [],
    attributes: toAttributeInputs(d.attributes),
    photos: photos.map((p, i) => ({ id: String(p.id), url: p.url, caption: p.caption ?? "", isCover: i === 0 })),
  };
}

/**
 * Buat (tanpa id) atau perbarui destinasi. Input dianggap SUDAH divalidasi.
 * Saat mengubah, hanya field yang berubah yang dikirim: jam buka yang rumit dan atribut
 * yang tidak dikenal form tetap utuh, dan riwayat perubahan hanya mencatat yang diubah.
 * Foto diurus terpisah dari browser (src/services/destination-photos.ts).
 */
export async function saveDestination(
  input: DestinationFormInput,
  options: Pick<DestinationFormOptions, "categoryAttributes">,
  id?: string,
  force = false
): Promise<{ id: string; mode: "created" | "updated" }> {
  const fields = options.categoryAttributes[input.categoryId] ?? [];
  const attributes = toAttributeValues(fields, input.attributes);
  const days = input.operatingDays.map((d) => WEEKDAYS.indexOf(d));
  const payload: Record<string, unknown> = {
    name: input.name,
    category_id: Number(input.categoryId),
    district_id: Number(input.districtId),
    status: input.status,
    description: input.description || null,
    address: input.address,
    open_hours: days.length > 0 ? toOpenHoursPayload(days, input.hours) : null,
    price_min: input.price.min,
    price_max: input.price.max,
    facilities: input.facilityIds,
    attributes,
    capacity: input.capacity,
    lat: input.location.lat,
    lng: input.location.lng,
  };

  if (!id) {
    const created = await apiSend<BackendManagedDetail>("/destinations", "POST", { ...payload, force });
    return { id: created.id, mode: "created" };
  }

  const current = await apiGet<BackendManagedDetail>(managedDestination(id));
  if (sameSchedule(current.open_hours, days, input.hours)) delete payload.open_hours;
  if (String(current.category.id) === input.categoryId) {
    // Pertahankan atribut yang tidak ada di form
    const known = new Set(fields.map((f) => f.key));
    const others = Object.entries(current.attributes ?? {}).filter(([key]) => !known.has(key));
    payload.attributes = { ...Object.fromEntries(others), ...attributes };
  }

  const changes = changedFields(current, payload);
  if (Object.keys(changes).length > 0) await apiSend(destination(id), "PATCH", changes);
  return { id, mode: "updated" };
}

const SIMILAR_PREFIX = "Mirip dengan: ";

/**
 * Backend menolak nama yang mirip dengan 409 + daftar nama di details.name.
 * Mengembalikan kandidatnya (untuk dialog "Tetap simpan"), atau null bila penyebabnya lain.
 */
export async function similarDestinations(error: unknown): Promise<DuplicateCandidate[] | null> {
  if (!(error instanceof ApiError) || error.status !== 409 || !error.details.name?.startsWith(SIMILAR_PREFIX)) return null;
  const listed = error.details.name.slice(SIMILAR_PREFIX.length);
  // Nama bisa memuat koma, jadi dicocokkan dengan daftar destinasi, bukan dipecah begitu saja
  const all = await getAllPages<BackendManagedItem>(MANAGED_DESTINATIONS);
  return all
    .filter((d) => `, ${listed}, `.includes(`, ${d.name}, `))
    .map((d) => ({ id: d.id, name: d.name, status: d.status, district: d.district.name }));
}

/* ---------- Dipakai modul lain ---------- */

/** Semua destinasi (id → data ringkas), termasuk yang sudah dihapus bila diminta. */
export async function getDestinationIndex(includeDeleted = false): Promise<Map<string, BackendManagedItem>> {
  const rows = await getAllPages<BackendManagedItem>(MANAGED_DESTINATIONS, { include_deleted: includeDeleted || undefined });
  return new Map(rows.map((d) => [d.id, d]));
}

export async function getUnpublishedPreview(limit: number): Promise<BackendManagedDetail[]> {
  const pick = (status: DestinationStatus) =>
    apiGet<BackendPage<BackendManagedItem>>(MANAGED_DESTINATIONS, { status, per_page: Math.min(limit, BACKEND_MAX_PAGE_SIZE) });
  const [draft, verified] = await Promise.all([pick("DRAFT"), pick("VERIFIED")]);
  // Setengah-setengah agar tombol saring DRAFT / VERIFIED sama-sama berisi
  const half = Math.ceil(limit / 2);
  const fromVerified = verified.data.slice(0, Math.max(limit - draft.data.length, limit - half));
  const picked = [...draft.data.slice(0, limit - fromVerified.length), ...fromVerified];
  return mapPool(picked, (d) => apiGet<BackendManagedDetail>(managedDestination(d.id)));
}

export const toDestinationOptions = (rows: Iterable<BackendManagedItem>): ReferenceOption[] =>
  [...rows].map((d) => ({ id: d.id, name: d.name }));
