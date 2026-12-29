"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { formatCoordinate, isInsideBounds } from "@/lib/admin-destination-form";
import type { GeoBounds, GeoPoint } from "@/types/admin";
import RegionMap from "./RegionMap";

const TITLE_ID = "pilih-titik-judul";
const DESC_ID = "pilih-titik-deskripsi";

/** Dialog pemilih titik: titik baru baru diterapkan setelah "Gunakan titik ini". */
export default function MapPointPicker({
  open,
  onClose,
  onConfirm,
  initialPoint,
  bounds,
  destinationName,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (point: GeoPoint) => void;
  initialPoint: GeoPoint | null;
  bounds: GeoBounds;
  destinationName: string;
}) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy={TITLE_ID} describedBy={DESC_ID} className="sm:max-w-2xl">
      {/* Dirender ulang tiap dibuka sehingga titik sementara selalu mulai dari nilai form */}
      <PickerBody
        onClose={onClose}
        onConfirm={onConfirm}
        initialPoint={initialPoint}
        bounds={bounds}
        destinationName={destinationName}
      />
    </Dialog>
  );
}

function PickerBody({
  onClose,
  onConfirm,
  initialPoint,
  bounds,
  destinationName,
}: Omit<Parameters<typeof MapPointPicker>[0], "open">) {
  const [point, setPoint] = useState<GeoPoint | null>(
    initialPoint && isInsideBounds(initialPoint, bounds) ? initialPoint : null
  );

  return (
    <div className="flex min-h-0 flex-col">
      <div className="overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={TITLE_ID} className="text-lg font-semibold tracking-tight text-ink">
              Tentukan titik pada peta
            </h2>
            <p id={DESC_ID} className="mt-1 text-sm text-muted">
              Klik atau ketuk lokasi {destinationName ? <strong className="font-medium text-ink">{destinationName}</strong> : "destinasi"}.
              Dengan keyboard: fokus ke peta, lalu gunakan tombol panah (Shift untuk langkah besar).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="-mr-2 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100 hover:text-ink"
          >
            <AdminIcon name="close" className="h-5 w-5" />
          </button>
        </div>

        <RegionMap
          bounds={bounds}
          point={point}
          onPick={setPoint}
          label="Peta Kabupaten ABC"
          describedBy={DESC_ID}
          className="mt-4 aspect-[4/3] sm:aspect-[16/10]"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p aria-live="polite" className="text-sm text-ink">
            {point ? (
              <>
                Titik terpilih:{" "}
                <span className="font-mono text-xs sm:text-sm">
                  {formatCoordinate(point.lat)}, {formatCoordinate(point.lng)}
                </span>
              </>
            ) : (
              <span className="text-muted">Belum ada titik dipilih.</span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={!point} onClick={() => point && onConfirm(point)}>
          Gunakan titik ini
        </Button>
      </div>
    </div>
  );
}
