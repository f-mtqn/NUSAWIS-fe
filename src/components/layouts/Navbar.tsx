"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/navigation";
import Container from "./Container";
// import Logo from "./Logo";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Tutup menu mobile setiap pindah halaman
  useEffect(() => setOpen(false), [pathname]);

  const linkClass = (href: string) =>
    `block rounded-md px-1 py-2 text-[15px] transition-colors hover:text-brand md:py-1 ${
      pathname === href ? "font-semibold text-brand" : "text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-white">
      <Container className="flex h-20 items-center justify-between">
        <nav aria-label="Navigasi utama" className="flex w-full items-center gap-10 justify-between">
          <h1>NUSAWIS LOGO</h1>
          {/* <Logo /> */}

          <ul className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={linkClass(item.href)}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-slate-100 md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {open && (
        <ul id="menu-mobile" className="border-t border-line/60 bg-white px-4 pb-3 pt-1 sm:px-6 md:hidden">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={linkClass(item.href)}
                aria-current={pathname === item.href ? "page" : undefined}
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
