import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import SummarySkeleton from "@/components/admin/summary/SummarySkeleton";
import SummaryView from "@/components/admin/summary/SummaryView";
import { getAdminSummary, type MockSimulation } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";

export const metadata: Metadata = { title: "Ringkasan" };

const SIMULATIONS: MockSimulation[] = ["empty", "error", "slow"];

export default function AdminSummaryPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <AdminPageHeader
        title="Ringkasan"
        description={
          <>
            <p>Pantau destinasi, pengajuan usaha, dan penggunaan NUSAWIS di seluruh Kabupaten ABC.</p>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      {/* Data bergantung ?periode= (runtime), jadi di-stream di dalam Suspense */}
      <Suspense fallback={<SummarySkeleton />}>
        <SummaryContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SummaryContent({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireWorkspaceSession("admin");
  const params = await searchParams;
  const periodId = typeof params.periode === "string" ? params.periode : undefined;
  const simulate = SIMULATIONS.find((s) => s === params.simulate);

  const summary = await getAdminSummary({ periodId }, simulate);
  return <SummaryView summary={summary} />;
}
