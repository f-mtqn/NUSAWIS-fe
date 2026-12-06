"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/ui/FormField";
import {
  LIMITS,
  fieldDomId,
  formatCoordinate,
  isInsideBounds,
  openStreetMapUrl,
  parseDecimal,
} from "@/lib/admin-destination-form";
import type { DistrictOption, GeoBounds, GeoPoint } from "@/types/admin";
import FormSection from "./FormSection";
import MapPointPicker from "./MapPointPicker";
import RegionMap from "./RegionMap";
import SelectBox from "./SelectBox";
import type { FormBindings } from "./types";

export default function LocationSection({
  form,
  districts,
  bounds,
  onPointChange,
}: {
  form: FormBindings;
  districts: DistrictOption[];
  bounds: GeoBounds;
  /** Set lintang & bujur sekaligus (dari peta) */
  onPointChange: (point: GeoPoint) => void;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;
  const [pickerOpen, setPickerOpen] = useState(false);

  const lat = parseDecimal(values.lat);
  const lng = parseDecimal(values.lng);
  const point = Number.isNaN(lat) || Number.isNaN(lng) ? null : { lat, lng };
  const outside = point && !isInsideBounds(point, bounds);
  const district = districts.find((d) => d.id === values.districtId);

  return (
    <FormSection id="lokasi" step={2} title="Lokasi" description="Alamat dan titik koordinat yang tampil di peta wisatawan.">
      <FormField id={fieldDomId("address")} label="Alamat lengkap" required error={errorFor("address")} hint="Sertakan nama jalan, nomor, desa/kelurahan.">
        {(a11y) => (
          <textarea
            {...a11y}
            rows={2}
            maxLength={LIMITS.address}
            autoComplete="street-address"
            placeholder="mis. Jl. Bukit No. 12, Desa Aruna, Kabupaten ABC"
            value={values.address}
            disabled={disabled}
            onChange={(e) => setValue("address", e.target.value)}
            onBlur={() => touch("address")}
            className={inputClasses({ invalid: Boolean(errorFor("address")), className: "min-h-20 resize-y py-2.5" })}
          />
        )}
      </FormField>

      <FormField id={fieldDomId("districtId")} label="Kecamatan" required error={errorFor("districtId")}>
        {(a11y) => (
          <SelectBox
            {...a11y}
            value={values.districtId}
            disabled={disabled}
            invalid={Boolean(errorFor("districtId"))}
            onChange={(v) => setValue("districtId", v)}
            onBlur={() => touch("districtId")}
            placeholder="Pilih kecamatan"
            options={districts}
          />
        )}
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <CoordinateInput form={form} field="lat" errorKey="location.lat" label="Lintang" hint="Rentang −90 sampai 90." placeholder="-7.245120" />
        <CoordinateInput form={form} field="lng" errorKey="location.lng" label="Bujur" hint="Rentang −180 sampai 180." placeholder="110.385240" />
      </div>

      <figure>
        <RegionMap
          bounds={bounds}
          districts={districts}
          point={point}
          highlightDistrictId={values.districtId}
          label={point ? `Peta lokasi, pin di ${formatCoordinate(point.lat)}, ${formatCoordinate(point.lng)}` : "Peta lokasi, belum ada titik"}
          className="aspect-[4/3] sm:aspect-video lg:aspect-[21/9]"
        />
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted">
          <span>
            Peta lokasi · {point ? `pin ${values.name.trim() || "destinasi"}` : "belum ada titik"}
            {district && ` · Kec. ${district.name}`}
          </span>
          {point && !outside && (
            <a
              href={openStreetMapUrl(point)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center gap-1 font-medium text-primary hover:underline"
            >
              Buka di OpenStreetMap
              <span className="sr-only">(tab baru)</span>
              <AdminIcon name="arrowRight" className="h-3.5 w-3.5 -rotate-45" />
            </a>
          )}
        </figcaption>
        {outside && (
          <p role="status" className="mt-2 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
            <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            Titik berada di luar wilayah Kabupaten ABC. Periksa kembali lintang dan bujur.
          </p>
        )}
      </figure>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => setPickerOpen(true)} disabled={disabled}>
          <AdminIcon name="map" className="h-4 w-4" />
          Tentukan titik pada peta
        </Button>
        {!point && district && (
          <Button variant="ghost" size="sm" onClick={() => onPointChange(district.center)} disabled={disabled}>
            Pakai titik tengah Kec. {district.name}
          </Button>
        )}
      </div>

      <MapPointPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onConfirm={(p) => {
          onPointChange(p);
          setPickerOpen(false);
        }}
        initialPoint={point}
        bounds={bounds}
        districts={districts}
        districtId={values.districtId}
        destinationName={values.name.trim()}
      />
    </FormSection>
  );
}

function CoordinateInput({
  form,
  field,
  errorKey,
  label,
  hint,
  placeholder,
}: {
  form: FormBindings;
  field: "lat" | "lng";
  errorKey: string;
  label: string;
  hint: string;
  placeholder: string;
}) {
  const { values, setValue, errorFor, touch, disabled } = form;
  const error = errorFor(errorKey);
  return (
    <FormField id={fieldDomId(errorKey)} label={label} required error={error} hint={hint}>
      {(a11y) => (
        <input
          {...a11y}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={values[field]}
          disabled={disabled}
          onChange={(e) => setValue(field, e.target.value)}
          onBlur={() => {
            // Rapikan ke 6 desimal bila valid
            const n = parseDecimal(values[field]);
            if (!Number.isNaN(n)) setValue(field, formatCoordinate(n));
            touch(errorKey);
          }}
          className={inputClasses({ invalid: Boolean(error), className: "h-11 font-mono tabular-nums" })}
        />
      )}
    </FormField>
  );
}
