"use client";

import { useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { hasInfoErrors, validateDestinationInfoInput } from "@/lib/pengelola";
import type { DestinationInfo, DestinationInfoErrors, SaveDestinationInfoResult } from "@/types/pengelola";
import { formatDateTimeWib } from "@/utils/format";
import DestinationIdentityCard from "./DestinationIdentityCard";
import PhotoGalleryCard from "./PhotoGalleryCard";
import VisitInfoCard from "./VisitInfoCard";
import {
  focusFirstError,
  toDestinationInfoInput,
  toUpdateInfoValues,
  type UpdateInfoValues,
} from "./types";

/** Form Update Info Wisata: validasi klien + simpan via Server Action. */
export default function UpdateInfoView({
  info,
  save,
}: {
  info: DestinationInfo;
  save: (request: unknown) => Promise<SaveDestinationInfoResult>;
}) {
  const [values, setValues] = useState<UpdateInfoValues>(() => toUpdateInfoValues(info));
  const [baseline, setBaseline] = useState<UpdateInfoValues>(() => toUpdateInfoValues(info));
  const [errors, setErrors] = useState<DestinationInfoErrors>({});
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(info.savedAt);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");

  const change = (patch: Partial<UpdateInfoValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    setFeedback("");
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => {
        delete next[key as keyof DestinationInfoErrors];
      });
      return next;
    });
  };

  const toggleDay = (index: number) =>
    change({
      operatingDays: values.operatingDays.includes(index)
        ? values.operatingDays.filter((day) => day !== index)
        : [...values.operatingDays, index].sort((a, b) => a - b),
    });

  const toggleFacility = (id: string) => {
    setValues((current) => ({
      ...current,
      facilityIds: current.facilityIds.includes(id)
        ? current.facilityIds.filter((facilityId) => facilityId !== id)
        : [...current.facilityIds, id],
    }));
    setErrors((current) => ({ ...current, facilities: undefined }));
    setFeedback("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = toDestinationInfoInput(info, values);
    const fieldErrors = validateDestinationInfoInput(input);
    if (hasInfoErrors(fieldErrors)) {
      setErrors(fieldErrors);
      setFeedback("");
      focusFirstError(fieldErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setFormError("");
    setFeedback("");
    try {
      const result = await save(input);
      if (!result.ok) {
        setErrors(result.errors);
        setFormError(result.message ?? "Periksa kembali isian yang ditandai.");
        focusFirstError(result.errors);
        return;
      }
      setSavedAt(result.savedAt);
      setBaseline({ ...values });
      setFeedback(`Perubahan tersimpan ${formatDateTimeWib(result.savedAt)}.`);
    } catch {
      setFormError("Informasi gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues(baseline);
    setErrors({});
    setFeedback("");
    setFormError("");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <DestinationIdentityCard destination={info} />

      <form onSubmit={submit} className="space-y-5 sm:space-y-6" noValidate>

        <VisitInfoCard
          values={values}
          errors={errors}
          facilityOptions={info.facilityOptions}
          variedHours={info.variedHours}
          onChange={change}
          onToggleDay={toggleDay}
          onToggleFacility={toggleFacility}
        />

        {formError && (
          <p role="alert" className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
            {formError}
          </p>
        )}

        {feedback && (
          <p role="status" className="flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft px-3 py-2 text-sm font-medium text-success">
            <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
            {feedback}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving} className="min-w-36">
            {saving ? (
              <>
                <AdminIcon name="refresh" className="h-4 w-4 animate-spin" />
                Menyimpan…
              </>
            ) : (
              "Simpan perubahan"
            )}
          </Button>
          <Button type="button" variant="outline" onClick={reset} disabled={saving}>
            Batal
          </Button>
        </div>

        <p className="text-xs text-muted">
          Terakhir disimpan {formatDateTimeWib(savedAt)}.
        </p>
      </form>

      {/* Di luar form: setiap perubahan foto langsung tersimpan */}
      <PhotoGalleryCard destinationId={info.id} destinationName={info.name} initialPhotos={info.photos} />
    </div>
  );
}
