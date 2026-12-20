import type { AdminIconName } from "@/components/admin/shell/AdminIcon";

/** Item navigasi yang dipakai bersama oleh area Pengelola Wisata & Dashboard Usaha. */
export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: AdminIconName;
  /** "logout" = dirender sebagai tombol Server Action (bila shell menyediakannya). */
  kind?: "logout";
}

/** Item aktif = kecocokan terpanjang agar subhalaman tidak mengaktifkan induknya. */
export function findActiveWorkspaceNavHref(
  pathname: string,
  items: WorkspaceNavItem[],
  homeHref: string
) {
  const matches = items.filter(
    (item) => pathname === item.href || (item.href !== homeHref && pathname.startsWith(`${item.href}/`))
  );
  return matches.sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
