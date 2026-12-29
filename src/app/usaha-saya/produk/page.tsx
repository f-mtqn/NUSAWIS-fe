import type { Metadata } from "next";
import { Suspense } from "react";
import ProdukView from "@/components/pengusaha/produk/ProdukView";
import BusinessUnavailableState from "@/components/pengusaha/shared/BusinessUnavailableState";
import OwnershipBanner from "@/components/pengusaha/shared/OwnershipBanner";
import { ProdukSkeleton } from "@/components/pengusaha/shared/PengusahaSkeleton";
import PengusahaPageHeader from "@/components/pengusaha/shell/PengusahaPageHeader";
import { getBusinessAccess, getBusinessProducts } from "@/services/pengusaha";
import { addProductAction, deleteProductAction, updateProductAction } from "./actions";

export const metadata: Metadata = { title: "Produk/Jasa" };

/** Produk/Jasa: daftar, tambah/edit/hapus, pagination, dan validasi harga. */
export default function PengusahaProductsPage() {
  return (
    <Suspense fallback={<ProdukSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}

/** Kegagalan memuat ditangani error.tsx (shell tetap tampil). */
async function ProductsContent() {
  const access = await getBusinessAccess();
  const header = <PengusahaPageHeader title="Produk/Jasa" description="Atur daftar produk dan harga usaha Anda." />;
  if (!access.ok) {
    return (
      <>
        {header}
        <BusinessUnavailableState submission={access.submission} />
      </>
    );
  }

  const { business } = access.context;
  const products = await getBusinessProducts();

  return (
    <>
      {header}
      <OwnershipBanner businessName={business.name} status={business.status} />
      <div className="mt-5 sm:mt-6">
        <ProdukView
          business={business}
          initial={products}
          add={addProductAction}
          update={updateProductAction}
          remove={deleteProductAction}
        />
      </div>
    </>
  );
}
