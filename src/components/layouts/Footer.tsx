import Container from "./Container";
import FooterLinks from "./FooterLinks";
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
          <FooterLinks />
        </nav>

        <div className="mt-6 text-xs leading-5 text-muted">
          <p>© {year} NUSAWIS · Rancangan publik</p>
          <p>Seluruh destinasi, usaha, ulasan, dan angka adalah data contoh fiktif.</p>
        </div>
      </Container>
    </footer>
  );
}
