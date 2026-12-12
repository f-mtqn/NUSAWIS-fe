import type { PublicFacility } from "@/types/public";
import FacilityIcon from "./FacilityIcon";

/** Daftar fasilitas sebagai pill ikon + label. */
export default function FacilitiesCard({ facilities }: { facilities: PublicFacility[] }) {
  return (
    <section aria-labelledby="fasilitas-destinasi">
      <h2 id="fasilitas-destinasi" className="text-xl font-semibold tracking-tight text-ink">
        Fasilitas
      </h2>

      {facilities.length > 0 ? (
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {facilities.map((facility) => (
            <li
              key={facility.id}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-sm text-ink shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <FacilityIcon id={facility.id} className="h-4 w-4 text-primary" />
              {facility.name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">Informasi fasilitas belum tersedia.</p>
      )}
    </section>
  );
}
