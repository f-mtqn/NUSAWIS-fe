import type { AdminIconName } from "@/components/admin/shell/AdminIcon";

export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: AdminIconName;
  kind?: "logout";
}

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
