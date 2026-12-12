import type { DestinationCharacteristics } from "@/types/public";

/** Karakteristik destinasi; baris menyesuaikan kategori dari data. */
export default function CharacteristicsCard({
  characteristics,
}: {
  characteristics: DestinationCharacteristics;
}) {
  return (
    <section
      aria-labelledby="karakteristik-destinasi"
      className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6"
    >
      <h2 id="karakteristik-destinasi" className="text-lg font-semibold tracking-tight text-ink">
        {characteristics.title}
      </h2>

      <dl className="mt-4 space-y-3 text-sm">
        {characteristics.items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
          >
            <dt className="text-muted">{item.label}</dt>
            <dd className="text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>

      {characteristics.note && (
        <p className="mt-4 border-t border-slate-200/80 pt-3.5 text-[13px] leading-relaxed text-muted">
          {characteristics.note}
        </p>
      )}
    </section>
  );
}
