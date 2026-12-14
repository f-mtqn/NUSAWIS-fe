import type { Metadata } from "next";
import { Suspense } from "react";
import ProfilView from "@/components/pengusaha/profil/ProfilView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { ProfilSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import DataErrorState from "@/components/ui/DataErrorState";
import { parsePengusahaSimulation, toMockSimulation } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { getBusinessContext, getBusinessProfileOptions } from "@/services/pengusaha";
import type { LinkableDestination } from "@/types/pengusaha";
import type { ReferenceOption } from "@/types/admin";
import { saveBusinessProfileAction } from "./actions";

export const metadata: Metadata = { title: "Profil Usaha" };

/** Profil Usaha: form data usaha, destinasi terkait, dan foto usaha. */
export default function PengusahaProfilePage({ searchParams }: PageProps<"/usaha-saya/profil">) {
  return (
    <Suspense fallback={<ProfilSkeleton />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileContent({
  searchParams,
}: {
  searchParams: PageProps<"/usaha-saya/profil">["searchParams"];
}) {
  const params = await searchParams;
  const simulate = toMockSimulation(parsePengusahaSimulation(params.simulate));
  const context = await getBusinessContext();

  if (!context) {
    return (
      <>
        <PengusahaPageHeader
          title="Profil Usaha"
          description="Perbarui informasi usaha Anda agar mudah ditemukan pengunjung."
        />
        <BusinessUnavailableState />
      </>
    );
  }

  const header = (
    <PengusahaPageHeader
      title="Profil Usaha"
      description={`Perbarui informasi ${context.business.name} agar mudah ditemukan pengunjung.`}
    />
  );
  const banner = <OwnershipBanner businessName={context.business.name} status={context.business.status} />;

  let options: { categories: ReferenceOption[]; destinations: LinkableDestination[] } | null = null;
  let errorMessage: string | undefined;
  try {
    options = await getBusinessProfileOptions(simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!options) {
    return (
      <>
        {header}
        {banner}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={PENGUSAHA_ROUTES.profile}
            resetLabel="Kembali ke Profil Usaha"
          />
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      {banner}
      <div className="mt-5 sm:mt-6">
        <ProfilView
          key={context.business.id}
          business={context.business}
          categories={options.categories}
          destinations={options.destinations}
          save={saveBusinessProfileAction}
        />
      </div>
    </>
  );
}
