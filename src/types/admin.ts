import type { UserRole } from "./auth";

/* ---------- Umum ---------- */

export type DestinationStatus = "DRAFT" | "VERIFIED" | "PUBLISHED";
export type BusinessSubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AdminProfile {
  id: string;
  name: string;
  role: "ADMIN";
  organization: string;
}

export interface ReportingPeriod {
  id: string;
  days: number;
  start: string;
  end: string;
}

/* ---------- Ringkasan ---------- */

export interface DailyValue {
  date: string;
  value: number;
}

export interface CategoryCount {
  id: string;
  name: string;
  count: number;
}

export interface KeywordCount {
  keyword: string;
  count: number;
}

export interface DestinationReviewItem {
  id: string;
  name: string;
  district: string;
  status: Exclude<DestinationStatus, "PUBLISHED">;
  reviewNote: string;
  updatedAt: string;
}

export interface BusinessSubmissionItem {
  id: string;
  businessName: string;
  ownerName: string;
  categoryName: string;
  submittedAt: string;
  status: BusinessSubmissionStatus;
}

export interface AdminSummary {
  period: ReportingPeriod;
  availablePeriods: ReportingPeriod[];
  updatedAt: string;

  destinations: {
    total: number;
    byStatus: Record<DestinationStatus, number>;
    asOf: string;
  };
  pendingBusinesses: {
    total: number;
    asOf: string;
  };
  pageViews: {
    total: number;
    previousTotal?: number;
  };
  searches: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  visits: {
    total: number;
    previousTotal?: number;
    daily: DailyValue[];
  };
  publishedByCategory: CategoryCount[];
  reviewQueue: {
    total: number;
    items: DestinationReviewItem[];
  };
  businessQueue: {
    pendingTotal: number;
    items: BusinessSubmissionItem[];
  };
}

export interface AdminSummaryQuery {
  periodId?: string;
}

/* ---------- Kelola Destinasi ---------- */

export interface ReferenceOption {
  id: string;
  name: string;
}

export interface DestinationListItem {
  id: string;
  name: string;
  slug: string;
  category: ReferenceOption;
  district: ReferenceOption;
  status: DestinationStatus;
  crowd: DestinationCrowd;
  isDeleted: boolean;
}

export interface DestinationCrowd {
  currentVisitors: number;
  capacity: number | null;
  level: CrowdLevel | null;
}

export type DestinationStatusFilter = "ALL" | "UNPUBLISHED" | DestinationStatus;

export interface DestinationListQuery {
  search?: string;
  categoryId?: string;
  districtId?: string;
  status?: DestinationStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface DestinationListResult extends Paginated<DestinationListItem> {
  statusCounts: Record<DestinationStatus, number> & { ALL: number };
  scopeTotal: number;
}

export interface DestinationFilterOptions {
  categories: ReferenceOption[];
  districts: ReferenceOption[];
}

export interface BulkStatusUpdateInput {
  ids: string[];
  status: DestinationStatus;
}

export interface BulkStatusUpdateResult {
  updatedIds: string[];
  failedIds: string[];
}

export type DestinationStatusActionResult =
  | ({ ok: true } & BulkStatusUpdateResult)
  | { ok: false; message: string };

export type DestinationActionResult = { ok: true } | { ok: false; message: string };

/* ---------- Form Destinasi ---------- */

export type Weekday = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export type CategoryAttributeField =
  | {
      key: string;
      label: string;
      type: "select";
      required?: boolean;
      hint?: string;
      options: ReferenceOption[];
      boolean?: boolean;
    }
  | {
      key: string;
      label: string;
      type: "text" | "textarea";
      required?: boolean;
      hint?: string;
      placeholder?: string;
      maxLength?: number;
    }
  | { key: string; label: string; type: "number"; required?: boolean; hint?: string; unit?: string; min?: number };

export interface PhotoRules {
  maxFiles: number;
  maxBytes: number;
  acceptedTypes: string[];
}

export interface DestinationFormOptions {
  categories: ReferenceOption[];
  districts: ReferenceOption[];
  facilities: ReferenceOption[];
  weekdays: { id: Weekday; name: string; short: string }[];
  categoryAttributes: Record<string, CategoryAttributeField[]>;
  regionBounds: GeoBounds;
  photoRules: PhotoRules;
}

export interface DestinationPhoto {
  id: string;
  url: string;
  caption: string;
  isCover: boolean;
}

export interface DestinationDetail extends Omit<DestinationListItem, "crowd"> {
  address: string;
  updatedAt: string;
  description: string;
  location: GeoPoint | null;
  price: { min: number | null; max: number | null };
  operatingDays: Weekday[];
  hours: { open: string; close: string } | null;
  variedHours?: string;
  capacity: number | null;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhoto[];
}

export interface DestinationPhotoInput {
  id?: string;
  sizeBytes: number;
  mimeType: string;
  isCover: boolean;
}

export interface DestinationFormInput {
  name: string;
  categoryId: string;
  description: string;
  address: string;
  districtId: string;
  location: { lat: number | null; lng: number | null };
  price: { min: number | null; max: number | null };
  operatingDays: Weekday[];
  hours: { open: string; close: string };
  capacity: number | null;
  facilityIds: string[];
  attributes: Record<string, string | number>;
  photos: DestinationPhotoInput[];
  status: DestinationStatus;
}

export type DestinationFormErrors = Partial<Record<string, string>>;

export type DuplicateCandidate = Pick<DestinationListItem, "id" | "name" | "status"> & { district: string };

export type SaveDestinationResult =
  | { ok: true; id: string; mode: "created" | "updated" }
  | { ok: false; reason: "validation"; errors: DestinationFormErrors }
  | { ok: false; reason: "duplicate"; candidates: DuplicateCandidate[] }
  | { ok: false; reason: "not_found" | "error"; message: string };

/* ---------- Kelola Kategori & Data Dasar ---------- */

export type MasterDataTab = "kategori" | "kecamatan" | "fasilitas" | "ambang";

export type CrowdLevel = "SEPI" | "SEDANG" | "RAMAI";

export interface CategoryMaster extends ReferenceOption {
  slug: string;
  usageCount: number;
  attributeLabels: string[];
}

export interface DistrictMaster extends ReferenceOption {
  usageCount: number;
}

export type FacilityMaster = ReferenceOption;

export interface CrowdThresholds {
  quietBelow: number;
  busyAbove: number;
}

export interface MasterData {
  categories: CategoryMaster[];
  districts: DistrictMaster[];
  facilities: FacilityMaster[];
  thresholds: CrowdThresholds;
}

export interface MasterNameInput {
  name: string;
}

export type CrowdThresholdsInput = CrowdThresholds;

export type MasterDataFieldErrors = Partial<Record<string, string>>;

export type MasterDataMutationResult =
  | { ok: true; message: string }
  | { ok: false; reason: "validation"; errors: MasterDataFieldErrors }
  | { ok: false; reason: "not_found" | "in_use" | "error"; message: string };

/* ---------- Kelola Akun & Peran ---------- */

export type AccountStatusFilter = "ACTIVE" | "INACTIVE";

export interface BusinessCounts {
  approved: number;
  pending: number;
  rejected: number;
}

export interface AccountListItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  assignments: ReferenceOption[];
  businesses: BusinessCounts;
  isCurrentUser: boolean;
  createdAt: string;
}

export interface AccountListQuery {
  search?: string;
  role?: UserRole;
  status?: AccountStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface AccountListResult {
  items: AccountListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  scopeTotal: number;
  activeAdminCount: number;
}

export interface AccountBusiness {
  id: string;
  name: string;
  categoryName: string;
  status: BusinessSubmissionStatus;
  submittedAt: string;
}

export interface AccountDetail extends AccountListItem {
  businessList: AccountBusiness[];
}

export interface AssignmentRelation {
  manager: ReferenceOption & { isActive: boolean };
  destinations: ReferenceOption[];
}

export interface AssignmentOverview {
  relations: AssignmentRelation[];
  shared: { destination: ReferenceOption; managers: string[] }[];
}

export interface AssignableDestination extends ReferenceOption {
  district: string;
  status: DestinationStatus;
  managers: { id: string; name: string }[];
}

export interface AccountCreateInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export type AccountMutationResult =
  | { ok: true; message: string }
  | { ok: false; reason: "self" | "last_admin" | "not_found" | "validation" | "error"; message: string };

/* ---------- Verifikasi Usaha ---------- */

export type BusinessStatusFilter = "ALL" | BusinessSubmissionStatus;

export type BusinessReviewCheckId = "pemilik" | "alamat" | "kontak" | "deskripsi";

export interface BusinessSubmissionListItem {
  id: string;
  businessName: string;
  category: ReferenceOption;
  owner: ReferenceOption;
  destination: ReferenceOption | null;
  submittedAt: string;
  status: BusinessSubmissionStatus;
  decidedAt?: string;
}

export interface BusinessSubmissionQuery {
  search?: string;
  destinationId?: string;
  ownerId?: string;
  status?: BusinessStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface BusinessSubmissionListResult extends Paginated<BusinessSubmissionListItem> {
  statusCounts: Record<BusinessSubmissionStatus, number> & { ALL: number };
  scopeTotal: number;
  owner?: ReferenceOption;
}

export interface BusinessDestinationOption extends ReferenceOption {
  submissionCount: number;
}

export interface BusinessSubmissionDecision {
  status: Exclude<BusinessSubmissionStatus, "PENDING">;
  decidedAt: string;
  decidedBy: Pick<AdminProfile, "id" | "name"> | null;
  reason?: string;
}

export interface BusinessSubmissionDetail extends BusinessSubmissionListItem {
  description: string;
  address: string;
  phone: string;
  owner: ReferenceOption & { email: string };
  decision?: BusinessSubmissionDecision;
}

export type BusinessDecisionInput =
  | { decision: "APPROVED"; destinationId?: string }
  | { decision: "REJECTED"; reason: string };

export type BusinessDecisionResult =
  | { ok: true; message: string; status: Exclude<BusinessSubmissionStatus, "PENDING"> }
  | { ok: false; reason: "validation"; message: string; field?: "reason" | "destination" }
  | { ok: false; reason: "not_found" | "conflict" | "error"; message: string };

/* ---------- Riwayat Perubahan (Audit Log) ---------- */

export type AuditEntityType = "DESTINATION" | "ACCOUNT" | "BUSINESS" | "MASTER_DATA";

export type AuditActionType = "CREATE" | "UPDATE" | "DELETE" | "VERIFY" | "ASSIGN";

export type AuditRangePreset = "today" | "7d" | "30d" | "month" | "all" | "custom";

export interface AuditActor {
  id: string;
  name: string;
  email?: string;
  role?: UserRole;
}

export interface AuditTarget {
  type: AuditEntityType;
  id: string;
  name: string;
  subtype?: string;
}

export type AuditValue = string | number | boolean | string[] | null;

export type AuditValueFormat =
  | "text"
  | "longtext"
  | "list"
  | "number"
  | "currency"
  | "percent"
  | "boolean"
  | "destinationStatus"
  | "businessStatus"
  | "role";

export interface AuditFieldChange {
  field: string;
  label: string;
  before: AuditValue;
  after: AuditValue;
  format?: AuditValueFormat;
}

export interface AuditSnapshotField {
  field: string;
  label: string;
  value: AuditValue;
  format?: AuditValueFormat;
}

export interface AuditLogListItem {
  id: string;
  occurredAt: string;
  target: AuditTarget;
  action: AuditActionType;
  summary: string;
  actor: AuditActor;
  detailKind: "snapshot" | "diff";
  fieldCount: number;
}

interface AuditLogDetailBase extends AuditLogListItem {
  note?: string;
}

export type AuditLogDetail =
  | (AuditLogDetailBase & { detailKind: "snapshot"; fields: AuditSnapshotField[] })
  | (AuditLogDetailBase & { detailKind: "diff"; changes: AuditFieldChange[] });

export interface AuditDateRange {
  preset: AuditRangePreset;
  from?: string;
  to?: string;
}

export interface AuditLogQuery {
  range?: AuditDateRange;
  entity?: AuditEntityType | "ALL";
  action?: AuditActionType | "ALL";
  actor?: string;
  targetId?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditLogListResult extends Paginated<AuditLogDetail> {
  truncated?: boolean;
  range: Required<Pick<AuditDateRange, "preset">> & { from: string; to: string };
  today: string;
  scopeTotal: number;
  target?: AuditTarget;
}

export type AuditActorSuggestion = Required<AuditActor>;

/* ---------- Statistik & KPI ---------- */

export interface StatisticsPeriod {
  from: string;
  to: string;
}

export interface StatisticsKpis {
  visits: { total: number; previousTotal?: number };
  pageViews: { total: number; previousTotal?: number };
  searches: { total: number; previousTotal?: number };
  rating: { average: number | null; reviewCount: number; newInPeriod: number };
}

export interface StatisticsOverview {
  period: StatisticsPeriod;
  days: number;
  previousPeriod?: StatisticsPeriod;
  updatedAt: string;
  kpis: StatisticsKpis;
  visitsDaily: DailyValue[];
  searchesDaily: DailyValue[];
  categories: CategoryCount[];
  topKeywords: KeywordCount[];
}

export interface DestinationRankingItem {
  rank: number;
  destination: ReferenceOption;
  category: ReferenceOption;
  pageViews: number;
  rating: { average: number | null; reviewCount: number };
}

export type DestinationRankingResult = Paginated<DestinationRankingItem>;

export interface StatisticsReport {
  overview: StatisticsOverview;
  ranking: DestinationRankingItem[];
}

export type StatisticsExportFormat = "csv" | "pdf";
