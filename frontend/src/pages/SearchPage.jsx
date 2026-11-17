import useSearchPage from "../hooks/useSearchPage.js";
import SearchInput from "../components/search/SearchInput.jsx";
import SearchCategoryFilters from "../components/search/SearchCategoryFilters.jsx";
import SearchResults from "../components/search/SearchResults.jsx";

export default function SearchPage() {
  const {
    q,
    searchInput,
    setSearchInput,
    activeCategory,
    setActiveCategory,
    handleSearch,
    results,
    isLoading,
    isError,
  } = useSearchPage();

  const totalResults =
    results.users.length +
    results.jobs.length +
    results.opportunities.length +
    results.books.length;

  return (
    <main className="min-h-screen p-2 bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Search Bonny Verify
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Find people, jobs, opportunities and books across Bonny Verify.
          </p>
        </div>

        <SearchInput
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onSubmit={handleSearch}
        />

        {q.trim().length >= 2 && (
          <SearchCategoryFilters
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
        )}

        {q.trim().length < 2 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-800">
              Start searching
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter at least two characters to find users, jobs, opportunities
              and books.
            </p>
          </div>
        )}

        {q.trim().length >= 2 && isLoading && (
          <div className="py-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-red-600" />
            <p className="mt-3 text-sm text-slate-500">
              Searching Bonny Verify...
            </p>
          </div>
        )}

        {q.trim().length >= 2 && isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Something went wrong while searching. Please try again.
          </div>
        )}

        {q.trim().length >= 2 && !isLoading && !isError && (
          <>
            <p className="text-sm text-slate-500">
              {totalResults} {totalResults === 1 ? "result" : "results"} found
              for <span className="font-semibold text-slate-800">"{q}"</span>
            </p>

            {totalResults > 0 ? (
              <SearchResults
                results={results}
                activeCategory={activeCategory}
              />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
                <h2 className="text-base font-semibold text-slate-800">
                  No results found
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Try another search term.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}