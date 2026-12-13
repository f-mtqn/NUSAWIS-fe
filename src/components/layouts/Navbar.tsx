"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import PublicIcon from "@/components/public/PublicIcon";
import { Dropdown, dropdownItemClass } from "@/components/ui/Dropdown";
import { AUTH_DEMO_NAME, AUTH_NAV_LINKS, NAV_LINKS } from "@/lib/navigation";
import { cn } from "@/utils/cn";
import Container from "./Container";
import Logo from "./Logo";

/** Menu pengguna demo untuk halaman sesi masuk (mock sesi Rani). */
function DemoUserMenu() {
  return (
    <Dropdown
      label={`Menu pengguna ${AUTH_DEMO_NAME}`}
      align="end"
      triggerClassName="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary md:min-h-9"
      trigger={
        <>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
            {AUTH_DEMO_NAME.charAt(0)}
          </span>
          <span>{AUTH_DEMO_NAME}</span>
          <PublicIcon name="chevronDown" className="h-4 w-4 text-muted" />
        </>
      }
    >
      <span
        role="menuitem"
        aria-disabled="true"
        className={cn(dropdownItemClass, "cursor-not-allowed opacity-50")}
      >
        <PublicIcon name="user" className="h-4 w-4" />
        Profil saya
        <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide">Soon</span>
      </span>
      <span className="my-1 block h-px bg-slate-100" aria-hidden="true" />
      <Link href="/" role="menuitem" className={dropdownItemClass}>
        <PublicIcon name="arrowRight" className="h-4 w-4 rotate-180" />
        Keluar dari pratinjau
      </Link>
    </Dropdown>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  // Menu mobile menyimpan path saat dibuka; pindah halaman otomatis menutupnya (tanpa effect)
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const open = openOnPath === pathname;

  const isItineraryRoute = pathname === "/itinerary" || pathname.startsWith("/itinerary/");
  const isPersonalRecommendationsRoute =
    pathname === "/rekomendasi/personal" || pathname.startsWith("/rekomendasi/personal/");
  const isAuthRoute = isItineraryRoute || isPersonalRecommendationsRoute;
  const links = isAuthRoute ? AUTH_NAV_LINKS : NAV_LINKS;
  // Navigasi sesi punya lebih banyak item; di tablet pakai menu hamburger.
  const desktopNavClass = isAuthRoute
    ? "hidden items-center gap-3 lg:flex lg:gap-5"
    : "hidden items-center gap-3 md:flex lg:gap-5";
  const collapsibleClass = isAuthRoute ? "lg:hidden" : "md:hidden";

  const isActive = (href: string) =>
    pathname === href ||
    (href === "/jelajahi" && pathname.startsWith("/destinasi/")) ||
    (href === "/itinerary" && pathname.startsWith("/itinerary/")) ||
    (href === "/rekomendasi" && pathname === "/rekomendasi") ||
    (href === "/rekomendasi/personal" && pathname.startsWith("/rekomendasi/personal"));

  const linkClass = (href: string) =>
    `flex min-h-11 items-center rounded-lg px-3 text-[15px] transition-colors hover:bg-slate-50 hover:text-primary md:min-h-9 md:px-2 md:hover:bg-transparent ${
      isActive(href) ? "font-semibold text-primary" : "text-ink"
    }`;

  const soonItemClass =
    "flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] text-slate-400 md:min-h-9 md:px-2";

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-white">
      <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
        <nav aria-label="Navigasi utama" className="flex w-full items-center justify-between gap-4">
          <Logo />

          <div className={desktopNavClass}>
            <ul className="flex items-center gap-1 lg:gap-2">
              {links.map((item) => (
                <li key={item.href}>
                  {item.soon ? (
                    <span title="Segera hadir" aria-disabled="true" className={soonItemClass}>
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      href={item.href}
                      className={linkClass(item.href)}
                      aria-current={isActive(item.href) ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {isAuthRoute && <DemoUserMenu />}
          </div>
        </nav>

        <button
          type="button"
          className={cn(
            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-slate-100",
            collapsibleClass
          )}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpenOnPath(open ? null : pathname)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {open && (
        <ul
          id="menu-mobile"
          className={cn(
            "border-t border-line/60 bg-white px-2 pb-3 pt-2 shadow-[0_12px_24px_-16px_rgba(15,23,42,0.25)] sm:px-4",
            collapsibleClass
          )}
        >
          {links.map((item) => (
            <li key={item.href}>
              {item.soon ? (
                <span title="Segera hadir" aria-disabled="true" className={soonItemClass}>
                  {item.label}
                  <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide">Soon</span>
                </span>
              ) : (
                <Link
                  href={item.href}
                  className={linkClass(item.href)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}

          {isAuthRoute && (
            <li className="mt-2 border-t border-slate-100 pt-2">
              <div className="flex min-h-11 items-center gap-2.5 px-3 text-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
                  {AUTH_DEMO_NAME.charAt(0)}
                </span>
                <div>
                  <p className="font-semibold text-ink">{AUTH_DEMO_NAME}</p>
                  <p className="text-xs text-muted">Mode pratinjau</p>
                </div>
              </div>
              <Link href="/" className={linkClass("/")}>
                Keluar dari pratinjau
              </Link>
            </li>
          )}
        </ul>
      )}
    </header>
  );
}
