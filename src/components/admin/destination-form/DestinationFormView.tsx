"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition, type FormEvent } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { buildDestinationSearch } from "@/lib/admin-destinations";
import {
  emptyDestinationFormValues,
  formatCoordinate,
  sortErrorKeys,
  toFormInput,
  toFormValues,
  validateDestinationForm,
  type DestinationFormValues,
} from "@/lib/admin-destination-form";
import { deleteDestinationPhoto, updateDestinationPhoto, uploadDestinationPhoto } from "@/services/destination-photos";
import { apiErrorMessage } from "@/services/backend";
import type {
  DestinationDetail,
  DestinationFormErrors,
  DestinationFormInput,
  DestinationFormOptions,
  DuplicateCandidate,
  GeoPoint,
  SaveDestinationResult,
} from "@/types/admin";
import { formatDateTimeWib } from "@/utils/format";
import BasicInfoSection from "./BasicInfoSection";
import CategoryAttributesSection from "./CategoryAttributesSection";
import DiscardChangesDialog from "./DiscardChangesDialog";
import DuplicateWarningDialog from "./DuplicateWarningDialog";
import { ErrorSummary, FormOutline, focusField } from "./FormOutline";
import LocationSection from "./LocationSection";
import PhotoSection from "./PhotoSection";
import PricingHoursSection from "./PricingHoursSection";
import StatusSaveSection from "./StatusSaveSection";
import type { FormBindings, PhotoItem } from "./types";

export type SaveDestinationRequest = { id?: string; input: DestinationFormInput; confirmDuplicate?: boolean };

interface CategoryNotice {
  message: string;
  previous: Pick<DestinationFormValues, "categoryId" | "attributes">;
}

const toPhotoItems = (detail: DestinationDetail | null): PhotoItem[] =>
  (detail?.photos ?? []).map((p) => ({
    key: p.id,
    id: p.id,
    url: p.url,
    label: p.caption || "Foto destinasi",
    sizeBytes: 0,
    mimeType: "",
    isCover: p.isCover,
  }));

const photoSignature = (photos: PhotoItem[]) => photos.map((p) => `${p.key}:${p.isCover ? 1 : 0}`).join("|");

/**
 * Orkestrator Form Destinasi (buat baru & ubah).
 * Data referensi, detail awal, dan aksi simpan diterima lewat props sehingga
 * komponen ini tidak tahu sumber datanya. Foto diunggah dari browser setelah data tersimpan.
 */
export default function DestinationFormView({
  options,
  initial,
  saveAction,
  listHref,
}: {
  options: DestinationFormOptions;
  /** Detail destinasi untuk mode ubah; null = tambah baru */
  initial: DestinationDetail | null;
  saveAction: (request: SaveDestinationRequest) => Promise<SaveDestinationResult>;
  /** Halaman Kelola Destinasi */
  listHref: string;
}) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();

  const initialValues = useMemo(() => (initial ? toFormValues(initial) : emptyDestinationFormValues), [initial]);
  const initialPhotos = useMemo(() => toPhotoItems(initial), [initial]);

  const [values, setValues] = useState<DestinationFormValues>(initialValues);
  const [photos, setPhotos] = useState<PhotoItem[]>(initialPhotos);
  const [touched, setTouched] = useState<ReadonlySet<string>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<DestinationFormErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[] | null>(null);
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const [categoryNotice, setCategoryNotice] = useState<CategoryNotice | null>(null);
  const [saved, setSaved] = useState(false);
  /** Destinasi baru yang datanya sudah tersimpan tetapi fotonya belum: percobaan berikutnya menjadi "ubah" */
  const [createdId, setCreatedId] = useState<string>();
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<string>();
  /** Pengguna memilih membuang perubahan dan sedang berpindah halaman */
  const [leaving, setLeaving] = useState(false);

  /** Kelola Destinasi dengan panel detail terbuka (+ penanda "disimpan" setelah simpan berhasil) */
  const detailHref = useCallback(
    (id: string, saved?: "created" | "updated") =>
      `${listHref}${buildDestinationSearch({
        query: {},
        detailId: id,
        saved: saved && (saved === "created" ? "dibuat" : "diubah"),
      })}`,
    [listHref]
  );

  /* ---------- Validasi ---------- */

  const input = useMemo(
    () =>
      toFormInput(
        values,
        photos.map((p) => ({ id: p.id, sizeBytes: p.sizeBytes, mimeType: p.mimeType, isCover: p.isCover }))
      ),
    [values, photos]
  );
  const clientErrors = useMemo(() => validateDestinationForm(input, options), [input, options]);
  const errors = useMemo(() => ({ ...serverErrors, ...clientErrors }), [serverErrors, clientErrors]);
  const errorKeys = useMemo(() => sortErrorKeys(errors), [errors]);

  const errorFor = useCallback(
    (key: string) => (submitted || touched.has(key) ? errors[key] : undefined),
    [errors, submitted, touched]
  );

  const touch = useCallback((key: string) => {
    setTouched((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, []);

  /* ---------- Perubahan nilai ---------- */

  const dirty =
    !saved &&
    !leaving &&
    (JSON.stringify(values) !== JSON.stringify(initialValues) || photoSignature(photos) !== photoSignature(initialPhotos));

  const setValue = useCallback<FormBindings["setValue"]>((key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setServerErrors((prev) => (Object.keys(prev).length ? {} : prev));
    setSaveError(null);
  }, []);

  const onCategoryChange = (categoryId: string) => {
    const schema = options.categoryAttributes[categoryId] ?? [];
    const kept: Record<string, string> = {};
    let lost = 0;
    for (const [key, value] of Object.entries(values.attributes)) {
      const field = schema.find((f) => f.key === key);
      const validSelect = field?.type !== "select" || field.options.some((o) => o.id === value);
      if (field && validSelect) kept[key] = value;
      else if (value.trim()) lost++;
    }
    const previousName = options.categories.find((c) => c.id === values.categoryId)?.name;
    setCategoryNotice(
      lost > 0
        ? {
            message: `${lost} isian atribut ${previousName ?? "kategori sebelumnya"} dikosongkan karena kategori diganti.`,
            previous: { categoryId: values.categoryId, attributes: values.attributes },
          }
        : null
    );
    setValue("categoryId", categoryId);
    setValue("attributes", kept);
    touch("categoryId");
  };

  const onPointChange = (point: GeoPoint) => {
    setValue("lat", formatCoordinate(point.lat));
    setValue("lng", formatCoordinate(point.lng));
    touch("location.lat");
    touch("location.lng");
  };

  const onPhotosChange = (next: PhotoItem[]) => {
    const kept = new Set(next.map((p) => p.key));
    const removed = photos.flatMap((p) => (p.id && !kept.has(p.key) ? [p.id] : []));
    if (removed.length > 0) setRemovedPhotoIds((prev) => [...prev, ...removed]);
    setPhotos(next);
    touch("photos");
    setServerErrors({});
    setSaveError(null);
  };

  /* ---------- Peringatan saat meninggalkan halaman ---------- */

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Navigasi di dalam aplikasi (sidebar, breadcrumb, "Kembali", menu akun) tidak memicu beforeunload,
  // jadi klik tautan internal dicegat pada fase capture selama ada perubahan belum disimpan.
  useEffect(() => {
    if (!dirty) return;
    const onClick = (e: globalThis.MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Tautan #anker di halaman yang sama (ringkasan error, panel kelengkapan) tetap jalan
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation(); // jangan sampai ke handler <Link> milik Next
      setLeaveTarget(`${url.pathname}${url.search}${url.hash}`);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [dirty]);

  const leaveTo = (href: string) => (dirty ? setLeaveTarget(href) : router.push(href));

  /* ---------- Simpan ---------- */

  const focusFirstError = (keys: string[]) => {
    if (keys.length === 0) return;
    // Tunggu ringkasan & pesan error dirender
    requestAnimationFrame(() => focusField(keys[0]));
  };

  /** Samakan foto di backend dengan daftar di form. Yang sudah berhasil dicatat agar percobaan ulang tidak menggandakannya. */
  const syncPhotos = async (destinationId: string) => {
    for (const id of removedPhotoIds) {
      await deleteDestinationPhoto(destinationId, id);
      setRemovedPhotoIds((prev) => prev.filter((x) => x !== id));
    }
    const pending = photos.filter((p) => p.file);
    let coverId = photos.find((p) => p.isCover)?.id;
    for (const [i, photo] of pending.entries()) {
      setProgress(`Mengunggah foto ${i + 1} dari ${pending.length}…`);
      const uploaded = await uploadDestinationPhoto(destinationId, photo.file!);
      if (photo.isCover) coverId = String(uploaded.id);
      setPhotos((prev) =>
        prev.map((p) => (p.key === photo.key ? { ...p, id: String(uploaded.id), file: undefined, sizeBytes: 0 } : p))
      );
    }
    const wasCover = initialPhotos.find((p) => p.isCover)?.id;
    if (coverId && (coverId !== wasCover || removedPhotoIds.length > 0)) {
      await updateDestinationPhoto(destinationId, coverId, { sort_order: 0 });
    }
  };

  const save = (confirmDuplicate: boolean) => {
    setSaveError(null);
    startSaving(async () => {
      let result: SaveDestinationResult;
      try {
        result = await saveAction({ id: initial?.id ?? createdId, input, confirmDuplicate });
      } catch {
        result = { ok: false, reason: "error", message: "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi." };
      }

      if (result.ok) {
        setDuplicates(null);
        if (!initial) setCreatedId(result.id);
        try {
          await syncPhotos(result.id);
        } catch (error) {
          const reason = apiErrorMessage(error, "koneksi ke server terputus.");
          setSaveError(`Data destinasi sudah tersimpan, tetapi fotonya belum lengkap: ${reason} Tekan Simpan untuk mencoba lagi.`);
          return;
        } finally {
          setProgress(undefined);
        }
        setSaved(true);
        router.push(detailHref(result.id, initial ? "updated" : "created"));
        return;
      }
      switch (result.reason) {
        case "duplicate":
          setDuplicates(result.candidates);
          break;
        case "validation":
          setDuplicates(null);
          setServerErrors(result.errors);
          focusFirstError(sortErrorKeys(result.errors));
          break;
        default:
          setDuplicates(null);
          setSaveError(result.message);
      }
    });
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving || saved) return;
    setSubmitted(true);
    const keys = sortErrorKeys(clientErrors);
    if (keys.length > 0) {
      focusFirstError(keys);
      return;
    }
    save(false);
  };

  /* ---------- Render ---------- */

  const busy = isSaving || saved;
  const form: FormBindings = { values, setValue, errorFor, touch, disabled: busy };
  const category = options.categories.find((c) => c.id === values.categoryId);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href={listHref}
          className="-mx-1 inline-flex min-h-10 items-center gap-1.5 rounded px-1 text-sm font-medium text-primary hover:underline"
        >
          <AdminIcon name="arrowLeft" className="h-4 w-4" />
          Kembali ke Kelola Destinasi
        </Link>
        {initial && (
          <p className="text-xs text-muted">
            Terakhir diubah <time dateTime={initial.updatedAt}>{formatDateTimeWib(initial.updatedAt)}</time>
          </p>
        )}
      </div>

      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={isSaving}
        aria-label={initial ? `Ubah destinasi ${initial.name}` : "Tambah destinasi"}
        className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:items-start xl:gap-6"
      >
        <div className="min-w-0 space-y-6">
          {submitted && errorKeys.length > 0 && <ErrorSummary errors={errors} orderedKeys={errorKeys} />}

          <BasicInfoSection form={form} categories={options.categories} onCategoryChange={onCategoryChange} />
          <LocationSection form={form} districts={options.districts} bounds={options.regionBounds} onPointChange={onPointChange} />
          <PricingHoursSection form={form} weekdays={options.weekdays} facilities={options.facilities} variedHours={initial?.variedHours} />
          <CategoryAttributesSection
            form={form}
            categoryName={category?.name}
            fields={options.categoryAttributes[values.categoryId] ?? []}
            changeNotice={
              categoryNotice
                ? {
                    message: categoryNotice.message,
                    onUndo: () => {
                      setValue("categoryId", categoryNotice.previous.categoryId);
                      setValue("attributes", categoryNotice.previous.attributes);
                      setCategoryNotice(null);
                    },
                    onDismiss: () => setCategoryNotice(null),
                  }
                : undefined
            }
          />
          <PhotoSection
            photos={photos}
            onChange={onPhotosChange}
            rules={options.photoRules}
            error={errorFor("photos")}
            disabled={busy}
          />
          <StatusSaveSection form={form} initialStatus={initial?.status} />

          {/* Bilah simpan: menempel di bawah layar pada mobile/tablet, kartu biasa pada desktop */}
          <div className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_12px_rgba(15,23,42,0.06)] backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:rounded-xl lg:border lg:p-5 lg:shadow-none">
            {saveError && (
              <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                {saveError}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="hidden text-xs text-muted sm:block">
                {dirty ? (
                  <span className="font-medium text-warning">Ada perubahan yang belum disimpan. </span>
                ) : null}
                Perubahan disimpan ke Riwayat Perubahan. Pastikan nama dan alamat bukan duplikat.
              </p>
              <div className="flex shrink-0 gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
                <Button type="submit" disabled={busy} aria-busy={isSaving}>
                  {isSaving || saved ? (
                    <>
                      <AdminIcon name="refresh" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                      {progress ?? "Menyimpan…"}
                    </>
                  ) : (
                    "Simpan destinasi"
                  )}
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => leaveTo(listHref)}>
                  Batal
                </Button>
              </div>
            </div>
          </div>
        </div>

        <aside className="hidden xl:sticky xl:top-24 xl:block">
          <FormOutline
            // Tanpa kategori belum ada skema atribut → bagian Atribut belum bisa dianggap lengkap
            errors={values.categoryId ? errors : { ...errors, "attributes.": "Pilih kategori terlebih dahulu." }}
            submitted={submitted} className="rounded-xl border border-slate-200 bg-surface p-3" />
        </aside>
      </form>

      <DuplicateWarningDialog
        candidates={duplicates}
        pending={isSaving}
        onReview={() => {
          setDuplicates(null);
          // <dialog> mengembalikan fokus ke tombol Simpan saat ditutup (di effect, setelah paint);
          // tunggu dua frame agar fokus ke field Nama tidak tertimpa
          requestAnimationFrame(() => requestAnimationFrame(() => focusField("name")));
        }}
        onConfirm={() => save(true)}
        reviewHref={(id) => detailHref(id)}
      />

      <DiscardChangesDialog
        open={leaveTarget !== null}
        onStay={() => setLeaveTarget(null)}
        onDiscard={() => {
          const href = leaveTarget!;
          setLeaving(true); // matikan peringatan beforeunload
          setLeaveTarget(null);
          router.push(href);
        }}
      />
    </>
  );
}
