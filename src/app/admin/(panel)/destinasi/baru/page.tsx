import type { Metadata } from "next";
import { Suspense } from "react";
import DestinationFormView from "@/components/admin/destination-form/DestinationFormView";
import {
  DestinationFormError,
  DestinationFormSkeleton,
  DestinationNotFound,
} from "@/components/admin/destination-form/DestinationFormStates";
import AdminPageHeader from "@/components/admin/shell/AdminPageHeader";
import { Skeleton } from "@/components/ui/States";
import { DESTINATION_FORM_PARAMS } from "@/lib/admin-destination-form";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { getDestinationDetail, getDestinationFormOptions, type MockSimulation } from "@/services/admin";
import { requireWorkspaceSession } from "@/services/auth/workspace-session";
import type { DestinationDetail, DestinationFormOptions } from "@/types/admin";
import { saveDestinationAction } from "./actions";

export const metadata: Metadata = { title: "Form Destinasi" };

type SearchParams = PageProps<"/admin/destinasi/baru">["searchParams"];

const SIMULATIONS: MockSimulation[] = ["error", "slow"];

async function readParams(searchParams: SearchParams) {
  const params = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const editId = first(params[DESTINATION_FORM_PARAMS.edit])?.trim().slice(0, 64) || undefined;
  const simulate = SIMULATIONS.find((s) => s === first(params[DESTINATION_FORM_PARAMS.simulate]));
  return { editId, simulate };
}

/**
 * Form Destinasi: tambah baru (/admin/destinasi/baru) atau ubah (?ubah=<id>).
 * Mode bergantung query string (runtime), jadi isi halaman di-stream di dalam Suspense.
 */
export default function DestinationFormPage({ searchParams }: PageProps<"/admin/destinasi/baru">) {
  return (
    <>
      <AdminPageHeader
        title="Form Destinasi"
        crumbs={[{ label: "Kelola Destinasi", href: ADMIN_ROUTES.destinations }]}
        description={
          <>
            <Suspense fallback={<Skeleton className="h-5 w-80 max-w-full" />}>
              <HeaderDescription searchParams={searchParams} />
            </Suspense>
            <p>Cakupan: seluruh Kabupaten ABC, tidak dibatasi penugasan.</p>
          </>
        }
      />

      <Suspense fallback={<DestinationFormSkeleton />}>
        <FormContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function HeaderDescription({ searchParams }: { searchParams: SearchParams }) {
  const { editId } = await readParams(searchParams);
  return (
    <p>
      {editId ? "Perbarui data destinasi" : "Tambah destinasi untuk Kabupaten ABC"}. Lengkapi informasi dasar, lokasi, dan atribut
      sesuai kategori. <span className="text-danger">*</span> Wajib diisi.
    </p>
  );
}

async function FormContent({ searchParams }: { searchParams: SearchParams }) {
  await requireWorkspaceSession("admin");
  const { editId, simulate } = await readParams(searchParams);

  let options: DestinationFormOptions;
  let initial: DestinationDetail | null = null;
  try {
    [options, initial] = await Promise.all([
      getDestinationFormOptions(simulate, editId),
      editId ? getDestinationDetail(editId) : Promise.resolve(null),
    ]);
  } catch (error) {
    // Pesan error server hanya ditampilkan saat development
    const message = process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined;
    return <DestinationFormError message={message} backHref={ADMIN_ROUTES.destinations} />;
  }

  if (editId && !initial) {
    return <DestinationNotFound id={editId} backHref={ADMIN_ROUTES.destinations} createHref={ADMIN_ROUTES.destinationForm} />;
  }

  return (
    <DestinationFormView
      // key: form di-reset penuh saat berpindah antara tambah ↔ ubah / antar destinasi
      key={initial?.id ?? "baru"}
      options={options}
      initial={initial}
      saveAction={saveDestinationAction}
      listHref={ADMIN_ROUTES.destinations}
    />
  );
}
