"use client";

import { useState } from "react";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { MASTER_LIMITS, validateFacilityInput } from "@/lib/admin-master-data";
import type { FacilityMaster } from "@/types/admin";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import MasterDataDialog from "./MasterDataDialog";
import type { MasterDataActions } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

/** Tambah (tanpa `facility`) atau ubah fasilitas: nama + status aktif. */
export default function FacilityEditDialog({
  facility,
  facilities,
  open,
  onClose,
  onSaved,
  save,
}: {
  facility: FacilityMaster | null;
  facilities: FacilityMaster[];
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  save: MasterDataActions["saveFacility"];
}) {
  const [name, setName] = useState(facility?.name ?? "");
  const [active, setActive] = useState(facility?.active ?? true);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState(false);
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onSaved(message);
  });

  const input = { name: name.replace(/\s+/g, " ").trim(), active };
  const clientErrors = validateFacilityInput(input, {
    otherNames: facilities.filter((f) => f.id !== facility?.id).map((f) => f.name),
  });
  const error = ((submitted || touched) && clientErrors.name) || mutation.serverErrors.name || undefined;
  const dirty = facility ? input.name !== facility.name || active !== facility.active : input.name.length > 0;
  const usage = facility?.usageCount ?? 0;

  const submit = () => {
    setSubmitted(true);
    if (clientErrors.name) {
      document.getElementById("fasilitas-nama")?.focus();
      return;
    }
    if (facility && !dirty) return onClose();
    mutation.run(() => save({ id: facility?.id, input }));
  };

  return (
    <MasterDataDialog
      open={open}
      onClose={onClose}
      title={facility ? `Ubah fasilitas · ${facility.name}` : "Tambah fasilitas"}
      description={
        facility
          ? `Dipakai oleh ${formatNumber(usage)} destinasi.`
          : "Fasilitas baru langsung dapat dipilih di Form Destinasi bila statusnya aktif."
      }
      dirty={dirty}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel={facility ? "Simpan fasilitas" : "Tambah fasilitas"}
      onSubmit={submit}
    >
      <FormField
        id="fasilitas-nama"
        label="Nama fasilitas"
        required
        error={error}
        hint={`${MASTER_LIMITS.facilityName.min}–${MASTER_LIMITS.facilityName.max} karakter, mis. "Ruang laktasi".`}
      >
        {(field) => (
          <input
            {...field}
            value={name}
            maxLength={MASTER_LIMITS.facilityName.max}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              mutation.clearServerError("name");
            }}
            onBlur={() => setTouched(true)}
            className={inputClasses({ invalid: Boolean(error), className: "h-11" })}
          />
        )}
      </FormField>

      <div className="rounded-lg border border-slate-200 p-4">
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span className="min-w-0">
            <span className="block text-sm font-medium text-ink">Status aktif</span>
            <span id="fasilitas-status-petunjuk" className="mt-0.5 block text-xs text-muted">
              {active
                ? "Aktif: dapat dipilih saat menambah atau mengubah destinasi."
                : "Nonaktif: tidak ditawarkan lagi di Form Destinasi."}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            aria-describedby="fasilitas-status-petunjuk"
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              "relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-focus-visible:ring-offset-2",
              active ? "bg-primary" : "bg-slate-300"
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none",
                active ? "translate-x-6" : "translate-x-1"
              )}
            />
          </span>
        </label>
        {!active && usage > 0 && (
          <p className="mt-3 rounded-md bg-warning-soft px-3 py-2 text-xs font-medium text-warning">
            {formatNumber(usage)} destinasi yang sudah memakai fasilitas ini tetap menyimpannya.
          </p>
        )}
      </div>
    </MasterDataDialog>
  );
}
