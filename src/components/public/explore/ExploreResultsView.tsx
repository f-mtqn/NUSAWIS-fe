import { buildExploreHref, countActiveFilters, withoutFilters } from "@/lib/public-explore";
import type { ExploreFilterOptions, ExploreResult } from "@/types/public";
import ExplorePagination from "./ExplorePagination";
import { NoResults, PageNotAvailable } from "./ExploreStates";
import ResultsGrid from "./ResultsGrid";
import ResultsHeader from "./ResultsHeader";
import SortControls from "./SortControls";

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
  const beyondLastPage = result.totalItems > 0 && result.page > result.totalPages;

  return (
    <div className="flex flex-col gap-6">
      <ResultsHeader totalItems={result.totalItems} filters={filters} options={options} simulate={simulate} />
      {result.totalItems > 0 && <SortControls filters={filters} simulate={simulate} />}

      {result.items.length > 0 ? (
        <ResultsGrid items={result.items} groupBy={filters.groupBy} />
      ) : beyondLastPage ? (
        <PageNotAvailable
          page={result.page}
          totalPages={result.totalPages}
          lastPageHref={buildExploreHref(filters, { page: result.totalPages, simulate })}
        />
      ) : (
        <NoResults
          hasFilters={countActiveFilters(filters) > 0}
          resetFiltersHref={buildExploreHref(withoutFilters(filters), { simulate })}
          clearSearchHref={filters.search ? buildExploreHref({ ...filters, search: undefined }, { simulate }) : undefined}
        />
      )}

      {!beyondLastPage && (
        <ExplorePagination
          page={result.page}
          totalPages={result.totalPages}
          hrefForPage={(page) => buildExploreHref(filters, { page, simulate })}
        />
      )}
    </div>
  );
}
