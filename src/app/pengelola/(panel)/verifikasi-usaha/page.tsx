import type { Metadata } from "next";
import { Suspense } from "react";
import DataErrorState from "@/components/ui/DataErrorState";
import { VerificationSkeleton } from "@/components/pengelola/shared/PengelolaSkeleton";
import PengelolaPageHeader from "@/components/pengelola/shell/PengelolaPageHeader";
import VerificationView from "@/components/pengelola/verifikasi-usaha/VerificationView";
import { parseBusinessStatus, parsePageParam } from "@/lib/pengelola";
import { PENGELOLA_ROUTES } from "@/lib/pengelola-navigation";
import { getLinkableDestinations } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import { getBusinessSubmissions, type BusinessReviewPage } from "@/services/pengelola";
import type { ReferenceOption } from "@/types/admin";
import { decideBusinessSubmissionAction } from "./actions";

export const metadata: Metadata = { title: "Verifikasi Usaha" };

/**
 * Verifikasi Usaha: seluruh pengajuan di kabupaten, filter status, panel tinjau. Tidak
 * mengikuti pemilih destinasi karena pengajuan belum terikat destinasi sampai disetujui.
 */
export default function PengelolaVerificationPage({ searchParams }: PageProps<"/pengelola/verifikasi-usaha">) {
  return (
    <Suspense fallback={<VerificationSkeleton />}>
      <VerificationContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerificationContent({
  searchParams,
}: {
  searchParams: PageProps<"/pengelola/verifikasi-usaha">["searchParams"];
}) {
  await requireWorkspaceSession("pengelola");
  const params = await searchParams;
  const status = parseBusinessStatus(params.status);

  const header = (
    <PengelolaPageHeader
      title="Verifikasi Usaha"
      description="Tinjau pengajuan usaha dari wisatawan di seluruh Kabupaten ABC."
    />
  );

  let data: [BusinessReviewPage, ReferenceOption[]];
  try {
    data = await Promise.all([getBusinessSubmissions(status, parsePageParam(params.halaman)), getLinkableDestinations()]);
  } catch (error) {
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return (
      <>
        {header}
        <DataErrorState message={message} resetHref={PENGELOLA_ROUTES.verification} />
      </>
    );
  }

  const [result, linkableDestinations] = data;
  return (
    <>
      {header}
      <VerificationView
        key={`${status}-${result.page}`}
        result={result}
        linkableDestinations={linkableDestinations}
        status={status}
        decide={decideBusinessSubmissionAction}
      />
    </>
  );
}
