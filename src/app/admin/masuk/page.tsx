import type { Metadata } from "next";
import WorkspaceLoginPage from "@/components/auth/WorkspaceLoginPage";

/** Halaman masuk privat — sengaja tidak ditautkan dari Navbar, Footer, atau /login. */
export const metadata: Metadata = { title: "Masuk Admin" };

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/masuk">) {
  return <WorkspaceLoginPage role="admin" searchParams={searchParams} />;
}
