"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Select } from "@/components/ui/Select";
import {
  EXPLORE_GROUP_OPTIONS,
  EXPLORE_SORT_OPTIONS,
  buildExploreHref,
  defaultExploreSort,
} from "@/lib/public-explore";
import type { ExploreFilters, ExploreGroup, ExploreSort } from "@/types/public";

/** Pilihan urutan & pengelompokan hasil; langsung diterapkan lewat URL (halaman → 1). */
export default function SortControls({ filters, simulate }: { filters: ExploreFilters; simulate?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const defaultSort = defaultExploreSort(filters.search);

  const apply = (patch: Partial<ExploreFilters>) =>
    startTransition(() => router.push(buildExploreHref({ ...filters, ...patch }, { simulate }), { scroll: false }));

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl" aria-busy={pending}>
      <Select
        label="Urutkan"
        value={filters.sort ?? defaultSort}
        disabled={pending}
        onChange={(event) => {
          const sort = event.target.value as ExploreSort;
          apply({ sort: sort === defaultSort ? undefined : sort });
        }}
        // Relevansi hanya bermakna bila ada kata kunci
        options={EXPLORE_SORT_OPTIONS.filter((o) => o.id !== "relevance" || filters.search).map((o) => ({
          value: o.id,
          label: o.label,
        }))}
      />
      <Select
        label="Kelompokkan"
        placeholder="Tidak dikelompokkan"
        value={filters.groupBy ?? ""}
        disabled={pending}
        onChange={(event) => apply({ groupBy: (event.target.value || undefined) as ExploreGroup | undefined })}
        options={EXPLORE_GROUP_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
      />
    </div>
  );
}
