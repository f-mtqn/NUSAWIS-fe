"use client";

import { useState, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import {
  validateBusinessProfileInput,
  validatePhotoFile,
} from "@/lib/pengusaha";
import type { ReferenceOption } from "@/types/admin";
import type {
  BusinessPhoto,
  BusinessProfile,
  BusinessProfileErrors,
  LinkedDestination,
  LinkableDestination,
  SaveBusinessProfileResult,
} from "@/types/pengusaha";
import { formatDateTimeWib } from "@/utils/format";
import BusinessFormCard from "./BusinessFormCard";
import DestinationLinkDialog from "./DestinationLinkDialog";
import {
  focusFirstProfileError,
  toProfileFormValues,
  toProfileInput,
  type ProfileFormValues,
} from "./types";

/** Form Profil Usaha: validasi klien + simpan via Server Action. */
export default function ProfilView({
  business,
  categories,
  destinations,
  save,
}: {
  business: BusinessProfile;
  categories: ReferenceOption[];
  destinations: LinkableDestination[];
  save: (request: unknown) => Promise<SaveBusinessProfileResult>;
}) {
  const initialValues = toProfileFormValues(business);
  const [values, setValues] = useState<ProfileFormValues>(initialValues);
  const [baseline, setBaseline] = useState<ProfileFormValues>(initialValues);
  const [destination, setDestination] = useState<LinkedDestination | null>(business.destination);
  const [destinationBaseline, setDestinationBaseline] = useState<LinkedDestination | null>(business.destination);
  const [photo, setPhoto] = useState<BusinessPhoto | null>(business.photo);
  const [photoBaseline, setPhotoBaseline] = useState<BusinessPhoto | null>(business.photo);
  const [errors, setErrors] = useState<BusinessProfileErrors>({});
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(business.updatedAt);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSession, setPickerSession] = useState(0);

  const change = (patch: Partial<ProfileFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    setFeedback("");
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => {
        delete next[key as keyof BusinessProfileErrors];
      });
      return next;
    });
  };

  const openPicker = () => {
    setPickerSession((session) => session + 1);
    setPickerOpen(true);
  };

  const selectDestination = (next: LinkableDestination) => {
    setDestination(next);
    setFeedback("");
  };

  const clearDestination = () => {
    setDestination(null);
    setFeedback("");
  };

  const onFile = (file: File) => {
    const problem = validatePhotoFile(file);
    if (problem) {
      setErrors((current) => ({ ...current, photo: problem }));
      return;
    }

    const url = URL.createObjectURL(file);
    setPhoto({
      id: `foto-${Date.now().toString(36)}`,
      url,
      alt: `Foto utama ${business.name}`,
      fileName: file.name,
      sizeBytes: file.size,
      mimeType: file.type,
    });
    setErrors((current) => ({ ...current, photo: undefined }));
    setFeedback("");
  };

  const removePhoto = () => {
    setPhoto(null);
    setErrors((current) => ({ ...current, photo: undefined }));
    setFeedback("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = toProfileInput(values, destination, photo);
    const fieldErrors = validateBusinessProfileInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setFeedback("");
      focusFirstProfileError(fieldErrors);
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
        focusFirstProfileError(result.errors);
        return;
      }
      setSavedAt(result.savedAt);
      setBaseline({ ...values });
      setDestinationBaseline(destination);
      setPhotoBaseline(photo);
      setFeedback(`Perubahan tersimpan ${formatDateTimeWib(result.savedAt)}.`);
    } catch {
      setFormError("Profil usaha gagal disimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues({ ...baseline });
    setDestination(destinationBaseline);
    setPhoto(photoBaseline);
    setErrors({});
    setFeedback("");
    setFormError("");
  };

  return (
    <>
      <form onSubmit={submit} noValidate>
        <BusinessFormCard
          business={business}
          values={values}
          errors={errors}
          categories={categories}
          destination={destination}
          photo={photo}
          onFieldChange={change}
          onOpenDestination={openPicker}
          onClearDestination={clearDestination}
          onFile={onFile}
          onRemovePhoto={removePhoto}
          footer={
            <>
              {formError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm font-medium text-danger"
                >
                  {formError}
                </p>
              )}
              {feedback && (
                <p
                  role="status"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-success/20 bg-success-soft px-3 py-2 text-sm font-medium text-success"
                >
                  <AdminIcon name="tick" className="mt-0.5 h-4 w-4 shrink-0" />
                  {feedback}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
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
                {savedAt && (
                  <p className="text-xs text-muted">Terakhir disimpan {formatDateTimeWib(savedAt)}.</p>
                )}
              </div>
            </>
          }
        />
      </form>

      <DestinationLinkDialog
        key={pickerSession}
        open={pickerOpen}
        currentId={destination?.id ?? null}
        destinations={destinations}
        onSelect={selectDestination}
        onClose={() => setPickerOpen(false)}
      />
    </>
  );
}
