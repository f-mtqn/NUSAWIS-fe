import type { Metadata } from "next";
import { Suspense } from "react";
import ProdukView from "@/components/pengusaha/produk/ProdukView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { ProdukSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import DataErrorState from "@/components/ui/DataErrorState";
import { parsePengusahaSimulation, toMockSimulation } from "@/lib/pengusaha";
import { PENGUSAHA_ROUTES } from "@/lib/pengusaha-navigation";
import { getBusinessContext, getBusinessProducts } from "@/services/pengusaha";
import type { BusinessProductsData } from "@/types/pengusaha";
import { addProductAction, deleteProductAction, updateProductAction } from "./actions";

export const metadata: Metadata = { title: "Produk/Jasa" };

/** Produk/Jasa: daftar, tambah/edit/hapus, pagination, dan validasi harga. */
export default function PengusahaProductsPage({ searchParams }: PageProps<"/usaha-saya/produk">) {
  return (
    <Suspense fallback={<ProdukSkeleton />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsContent({
  searchParams,
}: {
  searchParams: PageProps<"/usaha-saya/produk">["searchParams"];
}) {
  const params = await searchParams;
  const simulate = toMockSimulation(parsePengusahaSimulation(params.simulate));
  const context = await getBusinessContext();

  if (!context) {
    return (
      <>
        <PengusahaPageHeader
          title="Produk/Jasa"
          description="Atur daftar produk dan harga usaha Anda."
        />
        <BusinessUnavailableState />
      </>
    );
  }

  const header = (
    <PengusahaPageHeader
      title="Produk/Jasa"
      description={`Atur daftar produk dan harga ${context.business.name}.`}
    />
  );
  const banner = <OwnershipBanner businessName={context.business.name} status={context.business.status} />;

  let data: BusinessProductsData | null = null;
  let errorMessage: string | undefined;
  try {
    data = await getBusinessProducts(simulate);
  } catch (error) {
    errorMessage = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
  }

  if (!data) {
    return (
      <>
        {header}
        {banner}
        <div className="mt-5">
          <DataErrorState
            message={errorMessage}
            resetHref={PENGUSAHA_ROUTES.products}
            resetLabel="Kembali ke Produk/Jasa"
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
        <ProdukView
          business={context.business}
          initial={data}
          add={addProductAction}
          update={updateProductAction}
          remove={deleteProductAction}
        />
      </div>
    </>
  );
}
