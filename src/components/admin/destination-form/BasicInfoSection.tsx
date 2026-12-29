import { FormField, inputClasses } from "@/components/ui/FormField";
import { LIMITS, fieldDomId } from "@/lib/admin-destination-form";
import type { ReferenceOption } from "@/types/admin";
import { cn } from "@/utils/cn";
import FormSection from "./FormSection";
import SelectBox from "./SelectBox";
import type { FormBindings } from "./types";

export default function BasicInfoSection({
  form,
  categories,
  onCategoryChange,
}: {
  form: FormBindings;
  categories: ReferenceOption[];
  onCategoryChange: (categoryId: string) => void;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;
  const descLength = values.description.trim().length;

  return (
    <FormSection id="informasi" step={1} title="Informasi dasar" description="Nama, kategori, dan gambaran singkat destinasi.">
      <FormField
        id={fieldDomId("name")}
        label="Nama destinasi"
        required
        hint="Nama yang mirip dengan destinasi lain akan diperiksa saat menyimpan."
        error={errorFor("name")}
      >
        {(a11y) => (
          <input
            {...a11y}
            type="text"
            autoComplete="off"
            maxLength={LIMITS.name}
            placeholder="mis. Curug Cimahi"
            value={values.name}
            disabled={disabled}
            onChange={(e) => setValue("name", e.target.value)}
            onBlur={() => touch("name")}
            className={inputClasses({ invalid: Boolean(errorFor("name")), className: "h-11" })}
          />
        )}
      </FormField>

      <FormField id={fieldDomId("categoryId")} label="Kategori" required error={errorFor("categoryId")} hint="Atribut kategori di bagian 4 menyesuaikan pilihan ini.">
        {(a11y) => (
          <SelectBox
            {...a11y}
            value={values.categoryId}
            disabled={disabled}
            invalid={Boolean(errorFor("categoryId"))}
            onChange={(v) => onCategoryChange(v)}
            onBlur={() => touch("categoryId")}
            placeholder="Pilih kategori"
            options={categories}
          />
        )}
      </FormField>

      <FormField
        id={fieldDomId("description")}
        label="Deskripsi"
        error={errorFor("description")}
        hint="Ceritakan daya tarik utama, suasana, dan hal yang perlu diketahui wisatawan."
        labelAside={
          <span
            aria-live="polite"
            className={cn("text-xs tabular-nums", descLength > LIMITS.description ? "text-danger" : "text-muted")}
          >
            {descLength}/{LIMITS.description}
          </span>
        }
      >
        {(a11y) => (
          <textarea
            {...a11y}
            rows={5}
            maxLength={LIMITS.description}
            placeholder="mis. Air terjun di kawasan perbukitan dengan jalur jalan santai, area piknik, dan pemandangan lembah."
            value={values.description}
            disabled={disabled}
            onChange={(e) => setValue("description", e.target.value)}
            onBlur={() => touch("description")}
            className={inputClasses({ invalid: Boolean(errorFor("description")), className: "min-h-28 resize-y py-2.5 leading-relaxed" })}
          />
        )}
      </FormField>
    </FormSection>
  );
}
