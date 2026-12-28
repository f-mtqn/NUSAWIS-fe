import { redirect, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { WORKSPACE_AUTH, safeWorkspaceNext, type WorkspaceRole } from "@/lib/workspace-auth";
import { signInAdminAction, signInPengelolaAction } from "@/services/auth/workspace-actions";
import { getWorkspaceSession } from "@/services/auth/workspace-session";
import WorkspaceLoginCard from "./WorkspaceLoginCard";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const COPY: Record<WorkspaceRole, { eyebrow: string; title: string; description: string; submitLabel: string }> = {
  admin: {
    eyebrow: "Admin · Pemerintah",
    title: "Masuk Admin",
    description: "Khusus akun Admin Pemerintah untuk mengelola destinasi, data dasar, dan akun.",
    submitLabel: "Masuk ke Admin",
  },
  pengelola: {
    eyebrow: "Pengelola Wisata",
    title: "Masuk Pengelola",
    description: "Khusus akun Pengelola Wisata untuk input pengunjung, update info, dan verifikasi usaha.",
    submitLabel: "Masuk ke Area Pengelola",
  },
};

const ACTIONS = { admin: signInAdminAction, pengelola: signInPengelolaAction } as const;

/** Halaman masuk privat area kerja (di luar shell dasbor). */
export default function WorkspaceLoginPage({ role, searchParams }: { role: WorkspaceRole; searchParams: SearchParams }) {
  const props = {
    ...COPY[role],
    action: ACTIONS[role],
  };

  return (
    <main className="flex min-h-dvh items-start justify-center overflow-x-hidden bg-surface px-4 py-8 sm:items-center sm:px-6 sm:py-12">
      <Suspense fallback={<WorkspaceLoginCard {...props} next={WORKSPACE_AUTH[role].homePath} />}>
        <LoginWithSession role={role} searchParams={searchParams} {...props} />
      </Suspense>
    </main>
  );
}

async function LoginWithSession({
  role,
  searchParams,
  ...props
}: { role: WorkspaceRole; searchParams: SearchParams } & Omit<Parameters<typeof WorkspaceLoginCard>[0], "next">) {
  const [{ next: rawNext }, session] = await Promise.all([
    searchParams,
    // Backend tidak terjangkau: formulir tetap tampil, pesan muncul saat mencoba masuk.
    getWorkspaceSession(role).catch((error: unknown) => {
      unstable_rethrow(error);
      return null;
    }),
  ]);
  const next = safeWorkspaceNext(role, rawNext);
  // Sesi valid → tidak perlu masuk lagi.
  if (session) redirect(next);
  return <WorkspaceLoginCard {...props} next={next} />;
}
