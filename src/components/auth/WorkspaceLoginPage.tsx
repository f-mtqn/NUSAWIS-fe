import { redirect, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { WORKSPACE_AUTH, safeWorkspaceNext, type WorkspaceRole } from "@/lib/workspace-auth";
import { signInAdminAction, signInPengelolaAction } from "@/services/auth/workspace-actions";
import { getSessionEndedMessage, getWorkspaceSession } from "@/services/auth/workspace-session";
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

export default function WorkspaceLoginPage({ role, searchParams }: { role: WorkspaceRole; searchParams: SearchParams }) {
  const props = {
    ...COPY[role],
    action: ACTIONS[role],
  };

  return (
    <main className="flex min-h-dvh items-start justify-center overflow-x-hidden bg-surface px-4 py-8 sm:items-center sm:px-6 sm:py-12">
      <Suspense
        fallback={
          <div inert className="contents">
            <WorkspaceLoginCard {...props} next={WORKSPACE_AUTH[role].homePath} />
          </div>
        }
      >
        <LoginWithSession role={role} searchParams={searchParams} {...props} />
      </Suspense>
    </main>
  );
}

function nullOnError(error: unknown): null {
  unstable_rethrow(error);
  return null;
}

async function LoginWithSession({
  role,
  searchParams,
  ...props
}: { role: WorkspaceRole; searchParams: SearchParams } & Omit<Parameters<typeof WorkspaceLoginCard>[0], "next" | "notice">) {
  const [{ next: rawNext }, session] = await Promise.all([
    searchParams,
    getWorkspaceSession(role).catch(nullOnError),
  ]);
  const next = safeWorkspaceNext(role, rawNext);
  if (session) redirect(next);
  const notice = await getSessionEndedMessage(role).catch(nullOnError);
  return <WorkspaceLoginCard {...props} next={next} notice={notice} />;
}
