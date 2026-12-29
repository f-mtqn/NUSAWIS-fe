"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { AUTH_NAV_LINKS, NAV_LINKS } from "@/lib/navigation";

/** Tautan footer mengikuti status login, sama seperti Navbar. */
export default function FooterLinks() {
  const { user } = useAuth();

  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {(user ? AUTH_NAV_LINKS : NAV_LINKS).map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="text-[15px] text-brand hover:underline">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
