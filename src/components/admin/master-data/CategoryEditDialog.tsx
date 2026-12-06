"use client";

import { useState } from "react";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { MASTER_LIMITS, validateCategoryInput } from "@/lib/admin-master-data";
import type { CategoryMaster } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import MasterDataDialog from "./MasterDataDialog";
import type { MasterDataActions } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

/** "Ubah deskripsi" kategori. Nama & jumlah pemakaian hanya-baca (kategori tetap). */
export default function CategoryEditDialog({
  category,
  open,
  onClose,
  onSaved,
  save,
}: {
  category: CategoryMaster;
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  save: MasterDataActions["saveCategory"];
}) {
  const [description, setDescription] = useState(category.description);
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onSaved(message);
  });

  const input = { description: description.replace(/\s+/g, " ").trim() };
  const clientErrors = validateCategoryInput(input);
  const error = (submitted ? clientErrors.description : undefined) ?? mutation.serverErrors.description;
  const dirty = input.description !== category.description;
  const length = input.description.length;
  const { max } = MASTER_LIMITS.description;

  const submit = () => {
    setSubmitted(true);
    if (clientErrors.description) {
      document.getElementById("kategori-deskripsi")?.focus();
      return;
    }
    if (!dirty) return onClose();
    mutation.run(() => save({ id: category.id, input }));
  };

  return (
    <MasterDataDialog
      open={open}
      onClose={onClose}
      title={`Ubah deskripsi · ${category.name}`}
      description={`Digunakan oleh ${formatNumber(category.usageCount)} destinasi. Nama kategori tetap dan tidak dapat diubah.`}
      dirty={dirty}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel="Simpan deskripsi"
      onSubmit={submit}
    >
      <FormField
        id="kategori-deskripsi"
        label="Deskripsi kategori"
        required
        error={error}
        hint="Tampil sebagai penjelasan kategori bagi admin dan pengelola."
        labelAside={
          <span className={cn("text-xs tabular-nums", length > max ? "font-semibold text-danger" : "text-muted")} aria-live="polite">
            {length}/{max}
          </span>
        }
      >
        {(field) => (
          <textarea
            {...field}
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              mutation.clearServerError("description");
            }}
            className={inputClasses({ invalid: Boolean(error), className: "min-h-28 resize-y py-2.5 leading-relaxed" })}
          />
        )}
      </FormField>

      <section aria-labelledby="kategori-atribut-judul" className="rounded-lg border border-slate-200 bg-surface p-4">
        <h3 id="kategori-atribut-judul" className="text-sm font-semibold text-ink">
          Atribut di Form Destinasi
        </h3>
        <p className="mt-0.5 text-xs text-muted">Hanya-baca. Atribut mengikuti skema kategori yang dikelola tim pengembang.</p>
        {category.attributeLabels.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {category.attributeLabels.map((label) => (
              <li key={label} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                {label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted">Kategori ini belum memiliki atribut khusus.</p>
        )}
      </section>
    </MasterDataDialog>
  );
}
