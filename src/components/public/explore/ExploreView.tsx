import type { ReactNode } from "react";
import Container from "@/components/layouts/Container";
import SearchBar from "@/components/public/SearchBar";
import { EXPLORE_PARAMS, buildExploreSearch, countActiveFilters } from "@/lib/public-explore";
import type { ExploreFilterOptions, ExploreFilters } from "@/types/public";
import ExploreHeader from "./ExploreHeader";
import FilterPanel from "./FilterPanel";
import MobileFilterButton from "./MobileFilterButton";

export default function ExploreView({
  options,
  filters,
  simulate,
  children,
}: {
  options: ExploreFilterOptions;
  filters: ExploreFilters;
  simulate?: string;
  children: ReactNode;
}) {
  const hiddenFields = [...new URLSearchParams(buildExploreSearch({ ...filters, search: undefined }, { simulate }))].filter(
    ([name]) => name !== EXPLORE_PARAMS.search
  ) as [string, string][];
  const panelKey = buildExploreSearch(filters, { simulate }) || "bawaan";
  const activeCount = countActiveFilters(filters);

  return (
    <div className="overflow-x-hidden">
      <Container className="pb-14 pt-6 sm:pt-10 lg:pb-20">
        <ExploreHeader />

        <SearchBar
          key={`q-${filters.search ?? ""}`}
          defaultValue={filters.search ?? ""}
          allowEmpty
          hiddenFields={hiddenFields}
          className="mt-6 sm:mt-8"
        />

        <div className="mt-6 flex items-center justify-between gap-3 lg:hidden">
          <MobileFilterButton
            key={panelKey}
            options={options}
            filters={filters}
            activeCount={activeCount}
            simulate={simulate}
          />
        </div>

        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:items-start xl:gap-10">
          <aside
            aria-labelledby="filter-sidebar-title"
            className="hidden lg:block lg:rounded-2xl lg:border lg:border-slate-200/80 lg:bg-white lg:p-5 lg:shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <h2 id="filter-sidebar-title" className="mb-5 text-lg font-semibold text-ink">
              Filter pencarian
            </h2>
            <FilterPanel key={panelKey} options={options} filters={filters} simulate={simulate} />
          </aside>

          <section aria-labelledby="results-title" className="min-w-0">
            {children}
          </section>
        </div>
      </Container>
    </div>
  );
}
