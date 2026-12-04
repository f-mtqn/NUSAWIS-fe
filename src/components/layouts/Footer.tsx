import Link from "next/link";
import { NAV_LINKS } from "@/lib/navigation";
import Container from "./Container";
import { connection } from "next/server";

export default async function Footer() {
  await connection();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line/60 bg-surface">
      <Container className="py-12">
        <p className="text-xl font-medium">NUSAWIS</p>

        <p className="mt-5 leading-relaxed text-muted">
          Nusantara Smart Tourism System
          <br />
          Informasi pariwisata Kabupaten ABC, Indonesia.
        </p>

        <nav aria-label="Tautan footer" className="mt-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-[15px] text-brand hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 text-xs leading-5 text-muted">
          <p>© {year} NUSAWIS · Rancangan publik</p>
          <p>Seluruh destinasi, usaha, ulasan, dan angka adalah data contoh fiktif.</p>
        </div>
      </Container>
    </footer>
  );
}
