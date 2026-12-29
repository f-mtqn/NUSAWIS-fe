"use client";

import FormDialog from "@/components/ui/FormDialog";
import type { MasterDataMutationResult, ReferenceOption } from "@/types/admin";
import { useMasterDataMutation } from "./useMasterDataMutation";

/** Konfirmasi hapus kategori / kecamatan / fasilitas. */
export default function DeleteItemDialog({
  item,
  noun,
  description,
  open,
  onClose,
  onDeleted,
  remove,
}: {
  item: ReferenceOption;
  /** "kategori" | "kecamatan" | "fasilitas" */
  noun: string;
  description: string;
  open: boolean;
  onClose: () => void;
  onDeleted: (message: string) => void;
  remove: (request: { id: string }) => Promise<MasterDataMutationResult>;
}) {
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onDeleted(message);
  });

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Hapus ${noun} ${item.name}?`}
      description={description}
      pending={mutation.pending}
      pendingLabel="Menghapus…"
      failure={mutation.failure}
      submitLabel={`Hapus ${noun}`}
      submitTone="danger"
      onSubmit={() => mutation.run(() => remove({ id: item.id }))}
    />
  );
}
