/**
 * Bentuk data persis seperti kontrak backend NUSAWIS (/openapi.json), snake_case.
 * Hanya dipakai service layer: komponen memakai tipe camelCase di admin/pengelola/pengusaha.
 */
import type { BusinessStatus, UserRole } from "./auth";

export type BackendDataStatus = "DRAFT" | "VERIFIED" | "PUBLISHED";
export type BackendCrowdLevel = "SEPI" | "SEDANG" | "RAMAI";

/** Bentuk semua daftar berhalaman. per_page maksimal 50. */
export interface BackendPage<T> {
  data: T[];
  meta: { page: number; per_page: number; total: number };
}

export interface BackendNamed {
  id: number;
  name: string;
}

export interface BackendCategory extends BackendNamed {
  slug: string;
}

export interface BackendCategoryCount extends BackendCategory {
  /** Hanya destinasi PUBLISHED */
  destination_count: number;
}

export interface BackendDistrictCount extends BackendNamed {
  destination_count: number;
}

/** Rasio terhadap kapasitas (0,40 = 40%). */
export interface BackendCrowdThresholds {
  sedang: number;
  ramai: number;
}

export interface BackendCrowdNow {
  current_visitors: number;
  today_in: number;
  today_out: number;
  capacity: number | null;
  ratio: number | null;
  level: BackendCrowdLevel | null;
  updated_at: string | null;
}

export interface BackendManagedItem {
  id: string;
  name: string;
  slug: string;
  status: BackendDataStatus;
  deleted_at: string | null;
  category: BackendCategory;
  district: BackendNamed;
  crowd: BackendCrowdNow;
}

export interface BackendManagedDetail {
  id: string;
  name: string;
  slug: string;
  status: BackendDataStatus;
  deleted_at: string | null;
  category: BackendCategory;
  district: BackendNamed;
  description: string | null;
  address: string;
  lat: number | null;
  lng: number | null;
  contact: string | null;
  open_hours: Record<string, unknown> | null;
  price_min: number | null;
  price_max: number | null;
  facilities: string[] | null;
  attributes: Record<string, unknown> | null;
  capacity: number | null;
  avg_rating: number | null;
  rating_count: number | null;
  updated_at: string;
  crowd_today: BackendCrowdNow;
}

/** Foto wisata / usaha. sort_order 0 = sampul. */
export interface BackendPhoto {
  id: number;
  url: string;
  caption: string | null;
  sort_order: number;
}

export interface BackendUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface BackendManager {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
}

export interface BackendBusiness {
  id: string;
  name: string;
  category: BackendCategory;
  description: string | null;
  address: string | null;
  contact: string | null;
  status: BusinessStatus;
  reject_reason: string | null;
  reviewed_at: string | null;
  destination_id: string | null;
  created_at: string;
}

export interface BackendBusinessReview extends BackendBusiness {
  owner: { id: string; name: string; email: string };
  reviewer: { id: string; name: string } | null;
}

export interface BackendAuditLog {
  id: number;
  entity_type: string;
  entity_id: string;
  action: string;
  actor_id: string | null;
  actor_name: string | null;
  diff: Record<string, unknown> | null;
  created_at: string;
}

export interface BackendDailyCount {
  date: string;
  count: number;
}

export interface BackendKeywordCount {
  keyword: string;
  count: number;
}

/** GET /dashboard/kpi?days=1..90; periode selalu berakhir hari ini. */
export interface BackendKpi {
  scope: "managed" | "all";
  start: string;
  end: string;
  views_per_day: BackendDailyCount[];
  top_destinations: { id: string; name: string; slug: string; views: number }[];
  visitors_per_day: BackendDailyCount[];
  ratings: { total: number; average: number | null; new_in_period: number };
  /** Hanya untuk Admin */
  admin: {
    destinations_by_status: Record<BackendDataStatus, number>;
    deleted_destinations: number;
    published_by_category: Record<string, number>;
    users_by_role: Partial<Record<UserRole, number>>;
    businesses_by_status: Partial<Record<BusinessStatus, number>>;
    favorites_total: number;
    itineraries_total: number;
    searches_per_day: BackendDailyCount[];
    top_keywords: BackendKeywordCount[];
    zero_result_keywords: BackendKeywordCount[];
  } | null;
}

export interface BackendVisitorLog {
  type: "IN" | "OUT";
  count: number;
  recorded_at: string;
  recorded_by: { id: string; name: string } | null;
}

export interface BackendVisitorStats {
  destination_id: string;
  start: string;
  end: string;
  total_in: number;
  total_out: number;
  days: { date: string; total_in: number; total_out: number }[];
}

export interface BackendBusinessDashboard {
  business: BackendBusiness;
  product_count: number;
  photo_count: number;
  destination: {
    id: string;
    name: string;
    slug: string;
    status: BackendDataStatus;
    avg_rating: number | null;
    rating_count: number | null;
    quality_score: number;
    views_30d: number;
  } | null;
}

export interface BackendProduct {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  photo_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
