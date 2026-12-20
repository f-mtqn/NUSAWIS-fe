"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import {
  ADMIN_NAV,
  ADMIN_SECONDARY_NAV,
  findActiveNavHref,
} from "@/lib/admin-navigation";
import LogoutButton from "@/components/shell/LogoutButton";
import { logoutAdminAction } from "@/services/auth/workspace-actions";
import { cn } from "@/utils/cn";
import AdminIcon from "./AdminIcon";

export default function AdminSidebar({
  open,
  onClose,
  header,
}: {
  open: boolean;
  onClose: () => void;
  header: ReactNode;
}) {
  const pathname = usePathname();
  const activeHref = findActiveNavHref(pathname);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Saat drawer dibuka di mobile/tablet, pindahkan fokus ke dalamnya
  useEffect(() => {
    if (open) closeButtonRef.current?.focus();
  }, [open]);

  return (
    <aside
      id="admin-sidebar"
      aria-label="Navigasi admin"
      className={cn(
        // Mobile & tablet: drawer
        "print:hidden fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col border-r border-slate-200 bg-white shadow-xl transition-[transform,visibility] duration-200 ease-out",
        open ? "translate-x-0" : "invisible -translate-x-full",
        // Desktop: sidebar tetap
        "lg:visible lg:sticky lg:top-16 lg:bottom-auto lg:z-auto lg:h-[calc(100dvh-4rem)] lg:w-64 lg:shrink-0 lg:translate-x-0 lg:bg-surface/60 lg:shadow-none"
      )}
    >
      {/* Kepala drawer (mobile & tablet) */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 lg:hidden">
        <span className="text-base font-bold tracking-tight">Menu admin</span>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup menu navigasi"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100"
        >
          <AdminIcon name="close" className="h-6 w-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-5">
        <div className="px-3">{header}</div>

        <nav aria-label="Menu utama admin" className="mt-5">
          <ul className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const active = item.href === activeHref;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-primary-soft font-semibold text-primary-strong"
                        : "text-slate-700 hover:bg-slate-100 hover:text-ink"
                    )}
                  >
                    {active && (
                      <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary" />
                    )}
                    <AdminIcon
                      name={item.icon}
                      className={cn("h-5 w-5 shrink-0", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")}
                    />
                    <span className="leading-snug">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <nav aria-label="Tautan akun" className="mt-6 border-t border-slate-200 pt-4">
          <ul className="space-y-0.5">
            {ADMIN_SECONDARY_NAV.map((item) => {
              const active = pathname === item.href;
              const itemClass = cn(
                "flex w-full min-h-11 items-center lg:min-h-10 gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-primary-soft disabled:opacity-60",
                active ? "font-semibold text-primary-strong" : "text-primary"
              );
              const content = (
                <>
                  <AdminIcon name={item.icon} className="h-4 w-4 shrink-0" />
                  {item.label}
                </>
              );
              return (
                <li key={item.label}>
                  {item.kind === "logout" ? (
                    <LogoutButton action={logoutAdminAction} className={itemClass}>
                      {content}
                    </LogoutButton>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={itemClass}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
