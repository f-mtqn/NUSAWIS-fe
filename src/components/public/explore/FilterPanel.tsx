"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent, type ReactNode } from "react";
import CrowdBadge from "@/components/public/CrowdBadge";
import { Checkbox } from "@/components/ui/Checkbox";
import { Select } from "@/components/ui/Select";
import {
  EXPLORE_GROUP_OPTIONS,
  EXPLORE_PARAMS,
  EXPLORE_PATH,
  EXPLORE_SORT_OPTIONS,
  buildExploreHref,
  withoutFilters,
} from "@/lib/public-explore";
import { CROWD_LEVEL_ORDER } from "@/lib/public-routes";
import type { CrowdLevel, ExploreFilterOptions, ExploreFilters, MinRating } from "@/types/public";
import { cn } from "@/utils/cn";
import PriceRangeField from "./PriceRangeField";

/**
 * Panel "Filter pencarian". Formulir GET biasa ke /jelajahi sehingga tetap
 * berfungsi tanpa JavaScript; dengan JavaScript, URL dibangun ulang tanpa nilai
 * kosong lalu dinavigasi di sisi klien. Kata kunci (q) ikut terbawa, halaman → 1.
 *
 * Input tidak dikontrol (defaultValue): beri `key` dari induk berdasarkan URL
 * agar panel kembali sinkron setelah Reset / hapus chip / tombol kembali.
 */
export default function FilterPanel({
  options,
  filters,
  simulate,
  inDrawer = false,
  onApplied,
  className,
}: {
  options: ExploreFilterOptions;
  /** Filter yang sedang diterapkan (dari URL) */
  filters: ExploreFilters;
  simulate?: string;
  /** Tata letak drawer: isian bergulir, tombol aksi tetap di bawah (induk harus flex kolom) */
  inDrawer?: boolean;
  /** Dipanggil setelah navigasi dimulai (mis. menutup drawer) */
  onApplied?: () => void;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => (data.get(key) as string | null)?.trim() || undefined;
    const price = text(EXPLORE_PARAMS.price);
    const rating = text(EXPLORE_PARAMS.rating);

    const next: ExploreFilters = {
      search: filters.search,
      sort: filters.sort,
      groupBy: filters.groupBy,
      categoryId: text(EXPLORE_PARAMS.category),
      districtId: text(EXPLORE_PARAMS.district),
      maxPrice: price ? Number(price) : undefined,
      facilityIds: data.getAll(EXPLORE_PARAMS.facility) as string[],
      crowdLevels: (data.getAll(EXPLORE_PARAMS.crowd) as string[]).map((v) => v.toUpperCase() as CrowdLevel),
      minRating: rating ? (Number(rating) as MinRating) : undefined,
    };
    startTransition(() => router.push(buildExploreHref(next, { simulate })));
    onApplied?.();
  }

  const sortSlug = EXPLORE_SORT_OPTIONS.find((o) => o.id === filters.sort)?.slug;
  const groupSlug = EXPLORE_GROUP_OPTIONS.find((o) => o.id === filters.groupBy)?.slug;
  const resetHref = buildExploreHref(withoutFilters(filters), { simulate });

  return (
    <form
      action={EXPLORE_PATH}
      method="get"
      onSubmit={handleSubmit}
      aria-label="Filter pencarian"
      className={cn("flex flex-col", inDrawer && "min-h-0 flex-1", className)}
    >
      {/* Terbawa saat dikirim tanpa JavaScript */}
      {filters.search && <input type="hidden" name={EXPLORE_PARAMS.search} value={filters.search} />}
      {sortSlug && <input type="hidden" name={EXPLORE_PARAMS.sort} value={sortSlug} />}
      {groupSlug && <input type="hidden" name={EXPLORE_PARAMS.group} value={groupSlug} />}
      {simulate && <input type="hidden" name={EXPLORE_PARAMS.simulate} value={simulate} />}

      <div className={cn("flex flex-col gap-6", inDrawer && "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5 sm:px-6")}>
        <Select
          label="Kategori"
          name={EXPLORE_PARAMS.category}
          placeholder="Semua kategori"
          defaultValue={filters.categoryId ?? ""}
          options={options.categories.map((c) => ({ value: c.id, label: c.name }))}
          className="lg:h-10"
        />

        <Select
          label="Kecamatan"
          name={EXPLORE_PARAMS.district}
          placeholder="Semua kecamatan"
          defaultValue={filters.districtId ?? ""}
          options={options.districts.map((d) => ({ value: d.id, label: `Kec. ${d.name}` }))}
          className="lg:h-10"
        />

        <PriceRangeField name={EXPLORE_PARAMS.price} scale={options.price} defaultValue={filters.maxPrice} />

        {options.facilities.length > 0 && (
          <FilterGroup legend="Fasilitas">
            {options.facilities.map((f) => (
              <Checkbox
                key={f.id}
                name={EXPLORE_PARAMS.facility}
                value={f.id}
                defaultChecked={filters.facilityIds.includes(f.id)}
                label={f.name}
                wrapperClassName="flex lg:min-h-8"
              />
            ))}
          </FilterGroup>
        )}

        <FilterGroup legend="Tingkat keramaian">
          {CROWD_LEVEL_ORDER.map((level) => (
            <Checkbox
              key={level}
              name={EXPLORE_PARAMS.crowd}
              value={level.toLowerCase()}
              defaultChecked={filters.crowdLevels.includes(level)}
              label={<CrowdBadge level={level} className="px-2.5 py-1" />}
              wrapperClassName="flex lg:min-h-9"
            />
          ))}
        </FilterGroup>

        <Select
          label="Rating minimum"
          name={EXPLORE_PARAMS.rating}
          placeholder="Semua rating"
          defaultValue={filters.minRating ? String(filters.minRating) : ""}
          options={options.ratings.map((r) => ({ value: String(r.value), label: r.label }))}
          className="lg:h-10"
        />
      </div>

      <div
        className={cn(
          "flex gap-3",
          inDrawer
            ? "shrink-0 border-t border-slate-200/80 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6"
            : "mt-6"
        )}
      >
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-white lg:h-10 lg:flex-none",
            "shadow-sm transition-colors hover:bg-primary-hover active:bg-primary-strong disabled:opacity-70",
            "focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
          )}
        >
          {pending ? "Menerapkan…" : "Terapkan"}
        </button>
        <Link
          href={resetHref}
          onClick={() => onApplied?.()}
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-ink lg:h-10",
            "transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-strong"
          )}
        >
          Reset
        </Link>
      </div>
    </form>
  );
}

function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold text-ink">{legend}</legend>
      <div className="flex flex-col">{children}</div>
    </fieldset>
  );
}
