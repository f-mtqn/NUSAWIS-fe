"use client";

import { useState, type ReactNode } from "react";
import { FormField, inputClasses } from "@/components/ui/FormField";
import FormDialog from "@/components/ui/FormDialog";
import { validateNameInput } from "@/lib/admin-master-data";
import type { MasterDataMutationResult, MasterNameInput, ReferenceOption } from "@/types/admin";
import { useMasterDataMutation } from "./useMasterDataMutation";

export interface NameDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
}

/**
 * Tambah (tanpa `item`) atau ubah nama kategori / kecamatan / fasilitas.
 * Ketiganya hanya punya satu isian di backend, jadi dialognya sama.
 */
export default function NameEditDialog({
  item,
  others,
  noun,
  limits,
  description,
  hint,
  open,
  onClose,
  onSaved,
  save,
  children,
}: NameDialogProps & {
  item: ReferenceOption | null;
  /** Seluruh data sejenis, untuk memeriksa nama ganda */
  others: ReferenceOption[];
  /** "kategori" | "kecamatan" | "fasilitas" */
  noun: string;
  limits: { min: number; max: number };
  description: string;
  hint?: string;
  save: (input: MasterNameInput) => Promise<MasterDataMutationResult>;
  children?: ReactNode;
}) {
  const fieldId = `${noun}-nama`;
  const [name, setName] = useState(item?.name ?? "");
  const [checked, setChecked] = useState(false);
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onSaved(message);
  });

  const input = { name: name.replace(/\s+/g, " ").trim() };
  const clientError = validateNameInput(input, {
    label: `Nama ${noun}`,
    limits,
    otherNames: others.filter((o) => o.id !== item?.id).map((o) => o.name),
  }).name;
  const error = (checked && clientError) || mutation.serverErrors.name || undefined;
  const dirty = item ? input.name !== item.name : input.name.length > 0;

  const submit = () => {
    setChecked(true);
    if (clientError) {
      document.getElementById(fieldId)?.focus();
      return;
    }
    if (item && !dirty) return onClose();
    mutation.run(() => save(input));
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={item ? `Ubah ${noun} · ${item.name}` : `Tambah ${noun}`}
      description={description}
      dirty={dirty}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel={item ? `Simpan ${noun}` : `Tambah ${noun}`}
      onSubmit={submit}
    >
      <FormField id={fieldId} label={`Nama ${noun}`} required error={error} hint={hint ?? `${limits.min}–${limits.max} karakter.`}>
        {(field) => (
          <input
            {...field}
            value={name}
            maxLength={limits.max}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              mutation.clearServerError("name");
            }}
            onBlur={() => setChecked(true)}
            className={inputClasses({ invalid: Boolean(error), className: "h-11" })}
          />
        )}
      </FormField>
      {children}
    </FormDialog>
  );
}
