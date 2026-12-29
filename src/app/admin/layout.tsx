import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { template: "%s | Admin NUSAWIS", default: "Admin | NUSAWIS" },
  robots: { index: false, follow: false },
};

export default function AdminAreaLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
