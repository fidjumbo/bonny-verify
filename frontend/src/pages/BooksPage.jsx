
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenText,
  Plus,
  Search,
} from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";

export default function BooksPage() {
  const [kind, setKind] = useState("all");
  const [search, setSearch] = useState("");

  const query = useQuery({
    queryKey: ["books", kind, search],
    queryFn: () =>
      bookApi.list({
        type: kind === "all" ? undefined : kind,
        search: search || undefined,
        page: 1,
        limit: 12,
      }),
  });

  const body = unwrapData(query.data);
  const books = Array.isArray(body)
    ? body
    : body?.items || body?.books || body?.results || [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-12 p-2">

      {/* Header */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
            Our Language & History
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Keep our heritage alive
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Discover Ibani language lessons and stories about Bonny Island.
          </p>
        </div>

       <div className="flex flex-col gap-3 sm:flex-row">
  <Link
    to="/books/mine"
    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
  >
    <BookOpenText size={18} />
    My Books
  </Link>

  <Link
    to="/books/create"
    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
  >
    <Plus size={18} />
    Create a book
  </Link>
</div>
      </header>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books..."
            aria-label="Search books"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>

        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          aria-label="Filter book type"
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-red-500 sm:w-56"
        >
          <option value="all">All books</option>
          <option value="language">Ibani language</option>
          <option value="history">Bonny Island history</option>
        </select>
      </section>

      {/* Loading */}
      {query.isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {query.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {getErrorMessage(query.error, "Unable to load books.")}
          <button
            onClick={() => query.refetch()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!query.isLoading && !query.isError && books.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <BookOpenText size={32} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-gray-900">
            No books found
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            There are no published books matching your search yet.
            You can contribute by creating a book.
          </p>

          <Link
            to="/books/create"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Create a book
          </Link>
        </div>
      )}

      {/* Book cards */}
      {!query.isLoading && !query.isError && books.length > 0 && (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const id = book._id || book.id;
            const isHistory =
              String(book.type || book.category).toLowerCase() === "history";

            return (
              <Link
                key={id}
                to={`/books/${id}`}
                className="group flex min-h-[310px] flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {/* Book cover */}
                <div
                  className={`relative flex h-36 items-center justify-center ${
                    isHistory
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <BookOpenText size={34} strokeWidth={1.6} />
                  </div>

                  <span className="absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-600">
                    {isHistory ? "History" : "Ibani Language"}
                  </span>
                </div>

                {/* Book information */}
                <div className="flex flex-1 flex-col p-5">
                  {book.isOfficial && (
                    <span className="mb-3 w-fit rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-red-700">
                      Official Bonny Verify Book
                    </span>
                  )}

                  <h2 className="text-lg font-bold text-gray-900 transition group-hover:text-red-600">
                    {book.title || "Untitled book"}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                    {book.description || "Explore this community book."}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-4 mt-5">
                    <span className="truncate text-xs text-gray-400">
                      By{" "}
                      {book.creator?.name ||
                        book.creatorName ||
                        book.author?.name ||
                        "Community contributor"}
                    </span>

                    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-red-600">
                      Read book
                      <ArrowRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      )}
    </div>
  );
}
