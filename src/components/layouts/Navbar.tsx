"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV_LINKS } from "@/lib/navigation";
import Container from "./Container";
import Logo from "./Logo";

export default function Navbar() {
  const pathname = usePathname();
  // Menu mobile menyimpan path saat dibuka; pindah halaman otomatis menutupnya (tanpa effect)
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const open = openOnPath === pathname;

  // Halaman detail destinasi masih bagian dari alur Jelajahi
  const isActive = (href: string) =>
    pathname === href || (href === "/jelajahi" && pathname.startsWith("/destinasi/"));

  const linkClass = (href: string) =>
    `flex min-h-11 items-center rounded-lg px-3 text-[15px] transition-colors hover:bg-slate-50 hover:text-primary md:min-h-9 md:px-2 md:hover:bg-transparent ${
      isActive(href) ? "font-semibold text-primary" : "text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-white">
      <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
        <nav aria-label="Navigasi utama" className="flex w-full items-center gap-10 justify-between">
          <Logo />

          <ul className="hidden items-center gap-4 md:flex lg:gap-6">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={linkClass(item.href)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-slate-100 md:hidden"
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
        <ul id="menu-mobile" className="border-t border-line/60 bg-white px-2 pb-3 pt-2 shadow-[0_12px_24px_-16px_rgba(15,23,42,0.25)] sm:px-4 md:hidden">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={linkClass(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
