import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s | Pengelola Wisata NUSAWIS", default: "Pengelola Wisata | NUSAWIS" },
  robots: { index: false, follow: false },
};

export default function PengelolaAreaLayout({ children }: LayoutProps<"/pengelola">) {
  return children;
}
