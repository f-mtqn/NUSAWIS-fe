import { Suspense, type ReactNode } from "react";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";

/**
 * Kerangka situs publik: Navbar + konten + Footer. Tidak dipakai oleh area admin.
 * Lebar konten diatur tiap halaman (pakai <Container>) agar Beranda bisa memakai
 * section selebar layar.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      {/* Footer membaca waktu request (connection()), jadi dibungkus Suspense */}
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
