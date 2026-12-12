import { buildExploreHref, countActiveFilters } from "@/lib/public-explore";
import type { ExploreFilterOptions, ExploreResult } from "@/types/public";
import ExplorePagination from "./ExplorePagination";
import { NoResults } from "./ExploreStates";
import ResultsGrid from "./ResultsGrid";
import ResultsHeader from "./ResultsHeader";

/** Area hasil Jelajahi: jumlah, ringkasan filter, grid kartu / kosong, paginasi. */
export default function ExploreResultsView({
  result,
  options,
  simulate,
}: {
  result: ExploreResult;
  options: ExploreFilterOptions;
  simulate?: string;
}) {
  const { filters } = result;

  return (
    <div className="flex flex-col gap-6">
      <ResultsHeader totalItems={result.totalItems} filters={filters} options={options} simulate={simulate} />

      {result.items.length > 0 ? (
        <ResultsGrid items={result.items} />
      ) : (
        <NoResults
          hasFilters={countActiveFilters(filters) > 0}
          resetFiltersHref={buildExploreHref({ search: filters.search }, { simulate })}
          clearSearchHref={filters.search ? buildExploreHref({ ...filters, search: undefined }, { simulate }) : undefined}
        />
      )}

      <ExplorePagination
        page={result.page}
        totalPages={result.totalPages}
        hrefForPage={(page) => buildExploreHref(filters, { page, simulate })}
      />
    </div>
  );
}
