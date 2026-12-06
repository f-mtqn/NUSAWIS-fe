"use client";

import { useState } from "react";
import RegionMap from "@/components/admin/destination-form/RegionMap";
import { FormField, inputClasses } from "@/components/ui/FormField";
import { formatCoordinate, parseDecimal } from "@/lib/admin-destination-form";
import { validateDistrictInput } from "@/lib/admin-master-data";
import type { DistrictMaster, GeoBounds, GeoPoint } from "@/types/admin";
import { formatNumber } from "@/utils/format";
import MasterDataDialog from "./MasterDataDialog";
import type { MasterDataActions } from "./types";
import { useMasterDataMutation } from "./useMasterDataMutation";

const FIELD_IDS = { name: "kecamatan-nama", "center.lat": "kecamatan-lintang", "center.lng": "kecamatan-bujur" } as const;

/**
 * Ubah nama & titik tengah kecamatan. Kode wilayah hanya-baca.
 * Titik dapat diketik atau dipilih langsung pada peta (klik/ketuk, atau panah).
 */
export default function DistrictEditDialog({
  district,
  districts,
  bounds,
  open,
  onClose,
  onSaved,
  save,
}: {
  district: DistrictMaster;
  /** Seluruh kecamatan (untuk cek nama ganda & penanda peta) */
  districts: DistrictMaster[];
  bounds: GeoBounds;
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  save: MasterDataActions["saveDistrict"];
}) {
  const [name, setName] = useState(district.name);
  const [lat, setLat] = useState(formatCoordinate(district.center.lat));
  const [lng, setLng] = useState(formatCoordinate(district.center.lng));
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const mutation = useMasterDataMutation((message) => {
    onClose();
    onSaved(message);
  });

  const others = districts.filter((d) => d.id !== district.id);
  const input = { name: name.replace(/\s+/g, " ").trim(), center: { lat: parseDecimal(lat), lng: parseDecimal(lng) } };
  const clientErrors = validateDistrictInput(input, { bounds, otherNames: others.map((d) => d.name) });
  const errorFor = (key: keyof typeof FIELD_IDS) =>
    ((submitted || touched[key]) && clientErrors[key]) || mutation.serverErrors[key];

  const point: GeoPoint | null =
    Number.isFinite(input.center.lat) && Number.isFinite(input.center.lng) ? input.center : null;
  const renamed = input.name !== district.name;
  const moved =
    !point || formatCoordinate(point.lat) !== formatCoordinate(district.center.lat) || formatCoordinate(point.lng) !== formatCoordinate(district.center.lng);
  const dirty = renamed || moved;

  const setPoint = (p: GeoPoint) => {
    setLat(formatCoordinate(p.lat));
    setLng(formatCoordinate(p.lng));
    mutation.clearServerError("center.lat");
    mutation.clearServerError("center.lng");
  };

  const submit = () => {
    setSubmitted(true);
    const first = (Object.keys(FIELD_IDS) as (keyof typeof FIELD_IDS)[]).find((k) => clientErrors[k]);
    if (first) {
      document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    if (!dirty) return onClose();
    mutation.run(() => save({ id: district.id, input: { name: input.name, center: point! } }));
  };

  const coordinateField = (key: "center.lat" | "center.lng", label: string, value: string, set: (v: string) => void) => (
    <FormField id={FIELD_IDS[key]} label={label} required error={errorFor(key) || undefined}>
      {(field) => (
        <input
          {...field}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            set(e.target.value);
            mutation.clearServerError(key);
          }}
          onBlur={() => {
            setTouched((t) => ({ ...t, [key]: true }));
            const n = parseDecimal(value);
            if (Number.isFinite(n)) set(formatCoordinate(n));
          }}
          className={inputClasses({ invalid: Boolean(errorFor(key)), className: "h-11 font-mono tabular-nums" })}
        />
      )}
    </FormField>
  );

  return (
    <MasterDataDialog
      open={open}
      onClose={onClose}
      title={`Ubah kecamatan · ${district.name}`}
      description={`Kode wilayah ${district.code} · ${formatNumber(district.usageCount)} destinasi berada di kecamatan ini.`}
      dirty={dirty}
      pending={mutation.pending}
      failure={mutation.failure}
      submitLabel="Simpan kecamatan"
      onSubmit={submit}
    >
      <FormField
        id={FIELD_IDS.name}
        label="Nama kecamatan"
        required
        error={errorFor("name") || undefined}
        hint={
          renamed && district.usageCount > 0
            ? `Nama baru akan diterapkan ke ${formatNumber(district.usageCount)} destinasi beserta alamatnya.`
            : undefined
        }
      >
        {(field) => (
          <input
            {...field}
            value={name}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              mutation.clearServerError("name");
            }}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            className={inputClasses({ invalid: Boolean(errorFor("name")), className: "h-11" })}
          />
        )}
      </FormField>

      <fieldset className="min-w-0 space-y-3">
        <legend className="text-sm font-medium text-ink">Titik tengah kecamatan</legend>
        <p id="kecamatan-peta-petunjuk" className="text-xs text-muted">
          Dipakai sebagai posisi awal peta di Form Destinasi. Klik atau ketuk peta, atau fokuskan peta lalu gunakan tombol panah.
        </p>
        <RegionMap
          bounds={bounds}
          districts={others}
          point={point}
          onPick={setPoint}
          label={`Peta titik tengah Kecamatan ${input.name || district.name}`}
          describedBy="kecamatan-peta-petunjuk"
          className="aspect-[16/10]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {coordinateField("center.lat", "Lintang (latitude)", lat, setLat)}
          {coordinateField("center.lng", "Bujur (longitude)", lng, setLng)}
        </div>
        {moved && (
          <button
            type="button"
            onClick={() => setPoint(district.center)}
            className="inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline"
          >
            Kembalikan titik semula
          </button>
        )}
      </fieldset>
    </MasterDataDialog>
  );
}
