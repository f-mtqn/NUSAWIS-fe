import { Suspense, type ReactNode } from "react";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import Container from "@/components/layouts/Container";

/** Kerangka situs publik: Navbar + konten + Footer. Tidak dipakai oleh area admin. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <Container className="flex-1">{children}</Container>
      {/* Footer membaca waktu request (connection()), jadi dibungkus Suspense */}
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
