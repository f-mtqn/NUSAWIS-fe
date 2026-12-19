import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s | Admin NUSAWIS", default: "Admin | NUSAWIS" },
  robots: { index: false, follow: false },
};

/**
 * Pembungkus area admin: hanya metadata (noindex). Kerangka dasbor ada di
 * `(panel)/layout.tsx`, sehingga halaman `masuk` tampil tanpa sidebar/topbar.
 * Akses dijaga oleh `src/proxy.ts`.
 */
export default function AdminAreaLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
