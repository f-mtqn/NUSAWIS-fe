import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s | Pengelola Wisata NUSAWIS", default: "Pengelola Wisata | NUSAWIS" },
  robots: { index: false, follow: false },
};

/**
 * Pembungkus area pengelola: hanya metadata (noindex). Kerangka dasbor ada di
 * `(panel)/layout.tsx`, sehingga halaman `masuk` tampil tanpa sidebar/topbar.
 * Akses dijaga oleh `src/proxy.ts`.
 */
export default function PengelolaAreaLayout({ children }: LayoutProps<"/pengelola">) {
  return children;
}
