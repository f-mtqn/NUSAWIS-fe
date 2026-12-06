import { DESTINATION_STATUS_META, DESTINATION_STATUS_ORDER } from "@/components/admin/status";
import { FormFieldset } from "@/components/ui/FormField";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { fieldDomId } from "@/lib/admin-destination-form";
import type { DestinationStatus } from "@/types/admin";
import { cn } from "@/utils/cn";
import FormSection from "./FormSection";
import type { FormBindings } from "./types";

/** Pilihan status sebagai radio card (menggantikan dropdown pada desain). */
export default function StatusSaveSection({
  form,
  initialStatus,
}: {
  form: FormBindings;
  /** Status tersimpan (mode ubah) untuk menandai perubahan status */
  initialStatus?: DestinationStatus;
}) {
  const { values, setValue, errorFor, disabled } = form;
  const changed = initialStatus && initialStatus !== values.status;

  return (
    <FormSection id="status" step={6} title="Status & penyimpanan" description="Simpan sebagai DRAFT untuk dilengkapi nanti.">
      <FormFieldset id={fieldDomId("status")} legend="Status" required error={errorFor("status")}>
        <div className="mt-1 grid gap-3 md:grid-cols-3">
          {DESTINATION_STATUS_ORDER.map((status) => {
            const meta = DESTINATION_STATUS_META[status];
            const checked = values.status === status;
            return (
              <label
                key={status}
                className={cn(
                  "relative flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 transition-colors",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
                  checked ? "border-primary bg-primary-soft" : "border-line bg-white hover:border-slate-400"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="destination-status"
                    value={status}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => setValue("status", status)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <StatusBadge label={meta.label} tone={meta.tone} />
                  {initialStatus === status && <span className="ml-auto text-[11px] text-muted">saat ini</span>}
                </span>
                <span className="text-xs leading-relaxed text-muted">{meta.hint}</span>
              </label>
            );
          })}
        </div>
      </FormFieldset>

      {values.status === "PUBLISHED" && (
        <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          Destinasi PUBLISHED langsung tampil di situs publik. Pastikan data dan foto sudah benar.
        </p>
      )}
      {changed && (
        <p className="text-xs text-muted">
          Status akan berubah dari {DESTINATION_STATUS_META[initialStatus].label} ke {DESTINATION_STATUS_META[values.status].label}.
        </p>
      )}
    </FormSection>
  );
}
