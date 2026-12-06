"use client";

import { formatCoordinate } from "@/lib/admin-destination-form";
import { buildDestinationSearch } from "@/lib/admin-destinations";
import type { DistrictMaster, GeoBounds } from "@/types/admin";
import DistrictEditDialog from "./DistrictEditDialog";
import { useDialogTarget } from "@/components/ui/FormDialog";
import MasterDataListCard from "./MasterDataListCard";
import type { MasterDataColumn } from "./MasterDataTable";
import { RowAction, RuleTag, UsageCount, numberWord } from "./shared";
import type { ListControls, MasterDataActions, MasterDataRoutes } from "./types";

/** Tab "Kecamatan": wilayah administratif tetap; nama & titik tengah dapat diperbarui. */
export default function DistrictSection({
  districts,
  bounds,
  controls,
  routes,
  save,
  onSaved,
}: {
  districts: DistrictMaster[];
  bounds: GeoBounds;
  controls: ListControls;
  routes: MasterDataRoutes;
  save: MasterDataActions["saveDistrict"];
  onSaved: (message: string) => void;
}) {
  const dialog = useDialogTarget<DistrictMaster>();
  const editing = dialog.target ? (districts.find((d) => d.id === dialog.target!.id) ?? dialog.target) : null;

  const columns: MasterDataColumn<DistrictMaster>[] = [
    {
      key: "name",
      header: "Nama kecamatan",
      primary: true,
      cell: (d, layout) => (
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className={layout === "card" ? "text-base font-semibold text-ink" : "font-medium text-ink"}>{d.name}</span>
          <span className="font-mono text-xs text-muted">{d.code}</span>
        </div>
      ),
    },
    {
      key: "usage",
      header: "Digunakan",
      className: "whitespace-nowrap",
      cell: (d) => (
        <UsageCount
          count={d.usageCount}
          label={`di Kecamatan ${d.name}`}
          href={`${routes.destinations}${buildDestinationSearch({ query: { districtId: d.id } })}`}
        />
      ),
    },
    {
      key: "center",
      header: "Titik tengah",
      cell: (d) => (
        <span className="font-mono text-xs tabular-nums text-slate-700">
          {formatCoordinate(d.center.lat)}, {formatCoordinate(d.center.lng)}
        </span>
      ),
    },
    {
      key: "rule",
      header: "Ketentuan",
      cell: () => <RuleTag tone="locked">Wilayah tetap · tidak ditambah/dihapus</RuleTag>,
    },
    {
      key: "actions",
      header: "Aksi",
      actions: true,
      className: "whitespace-nowrap",
      cell: (d, layout) => (
        <RowAction layout={layout} onClick={() => dialog.show(d)} label={`Ubah Kecamatan ${d.name}`}>
          Ubah
        </RowAction>
      ),
    },
  ];

  return (
    <>
      <MasterDataListCard
        id="kecamatan"
        title="Kecamatan"
        description={`${numberWord(districts.length).replace(/^./, (ch) => ch.toUpperCase())} kecamatan di Kabupaten ABC. Nama dan titik tengah dapat diperbarui.`}
        noun="kecamatan"
        searchPlaceholder="Cari nama kecamatan"
        items={districts}
        columns={columns}
        controls={controls}
        emptyState={{
          title: "Belum ada kecamatan",
          description: "Data wilayah belum tersedia dari server. Muat ulang halaman beberapa saat lagi.",
        }}
        callout="Titik tengah menjadi posisi awal peta di Form Destinasi. Mengganti nama kecamatan ikut memperbarui destinasi dan alamat yang memakainya."
      />

      {editing && (
        <DistrictEditDialog
          key={dialog.key}
          district={editing}
          districts={districts}
          bounds={bounds}
          open={dialog.open}
          onClose={dialog.hide}
          onSaved={onSaved}
          save={save}
        />
      )}
    </>
  );
}
