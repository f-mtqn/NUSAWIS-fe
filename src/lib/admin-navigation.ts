import type { AdminIconName } from "@/components/admin/shell/AdminIcon";
import { WORKSPACE_AUTH } from "./workspace-auth";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: AdminIconName;
  description?: string;
  kind?: "logout";
}

export const ADMIN_HOME = "/admin";

export const ADMIN_ROUTES = {
  summary: ADMIN_HOME,
  destinations: "/admin/destinasi",
  destinationForm: "/admin/destinasi/baru",
  categories: "/admin/kategori",
  accounts: "/admin/akun",
  businessVerification: "/admin/verifikasi",
  history: "/admin/riwayat",
  statistics: "/admin/statistik",
  profile: "/admin/profil",
  publicSite: "/",
  logout: WORKSPACE_AUTH.admin.loginPath,
} as const;

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Ringkasan", href: ADMIN_ROUTES.summary, icon: "grid" },
  {
    label: "Kelola Destinasi",
    href: ADMIN_ROUTES.destinations,
    icon: "list",
    description: "Kelola data, status, dan penerbitan destinasi wisata.",
  },
  {
    label: "Form Destinasi",
    href: ADMIN_ROUTES.destinationForm,
    icon: "plus",
    description: "Tambah destinasi baru beserta lokasi, foto, dan informasinya.",
  },
  {
    label: "Kelola Kategori & Data Dasar",
    href: ADMIN_ROUTES.categories,
    icon: "table",
    description: "Kelola kategori, kecamatan, dan data referensi lainnya.",
  },
  {
    label: "Kelola Akun & Peran",
    href: ADMIN_ROUTES.accounts,
    icon: "users",
    description: "Kelola akun pengguna, pengelola wisata, dan hak aksesnya.",
  },
  {
    label: "Verifikasi Usaha",
    href: ADMIN_ROUTES.businessVerification,
    icon: "check",
    description: "Tinjau dan putuskan pengajuan usaha dari wisatawan.",
  },
  {
    label: "Riwayat Perubahan",
    href: ADMIN_ROUTES.history,
    icon: "clock",
    description: "Lihat jejak perubahan data oleh seluruh admin dan pengelola.",
  },
  {
    label: "Statistik & KPI",
    href: ADMIN_ROUTES.statistics,
    icon: "chart",
    description: "Analisis kunjungan, pencarian, dan indikator kinerja pariwisata.",
  },
];

export const ADMIN_SECONDARY_NAV: AdminNavItem[] = [
  { label: "Situs utama", href: ADMIN_ROUTES.publicSite, icon: "arrowLeft" },
  {
    label: "Profil akun",
    href: ADMIN_ROUTES.profile,
    icon: "user",
    description: "Ubah nama dan kata sandi akun Anda.",
  },
  { label: "Keluar", href: ADMIN_ROUTES.logout, icon: "logout", kind: "logout" },
];

const IMPLEMENTED_ADMIN_PAGES: string[] = [
  ADMIN_HOME,
  ADMIN_ROUTES.destinations,
  ADMIN_ROUTES.destinationForm,
  ADMIN_ROUTES.categories,
  ADMIN_ROUTES.accounts,
  ADMIN_ROUTES.businessVerification,
  ADMIN_ROUTES.history,
  ADMIN_ROUTES.statistics,
  ADMIN_ROUTES.profile,
];

export const ADMIN_PLACEHOLDER_PAGES = [...ADMIN_NAV, ...ADMIN_SECONDARY_NAV].filter(
  (item) =>
    item.kind !== "logout" && item.href.startsWith(`${ADMIN_HOME}/`) && !IMPLEMENTED_ADMIN_PAGES.includes(item.href)
);

export function findActiveNavHref(pathname: string, items: AdminNavItem[] = ADMIN_NAV) {
  const matches = items.filter(
    (item) => pathname === item.href || (item.href !== ADMIN_HOME && pathname.startsWith(`${item.href}/`))
  );
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
