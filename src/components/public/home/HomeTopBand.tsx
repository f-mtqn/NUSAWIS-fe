import type { ReactNode } from "react";
import Container from "@/components/layouts/Container";

/**
 * Pita atas Beranda (latar abu lembut selebar layar): pencarian, hero, kategori.
 * Dipakai juga oleh skeleton & error state supaya kerangka halaman tetap sama.
 * Desktop memakai padding lebih kecil agar hero tampil lebih lebar dari konten.
 */
export default function HomeTopBand({ children }: { children: ReactNode }) {
  return (
    <div className="border-b border-slate-200/70 bg-surface">
      <Container className="flex flex-col gap-6 pb-6 pt-5 sm:gap-8 sm:pt-8 lg:px-8 lg:pb-8">{children}</Container>
    </div>
  );
}
