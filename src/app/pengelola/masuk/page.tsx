import type { Metadata } from "next";
import WorkspaceLoginPage from "@/components/auth/WorkspaceLoginPage";

export const metadata: Metadata = { title: "Masuk Pengelola" };

export default function PengelolaLoginPage({ searchParams }: PageProps<"/pengelola/masuk">) {
  return <WorkspaceLoginPage role="pengelola" searchParams={searchParams} />;
}
