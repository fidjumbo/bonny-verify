
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import { bookApi, unwrapData, getErrorMessage } from "../api.js";

export default function BookDetailPage() {
  const { id } = useParams();
  const [activePage, setActivePage] = useState(0);

  const query = useQuery({
    queryKey: ["book", id],
    queryFn: () => bookApi.detail(id),
  });

  const response = unwrapData(query.data);
  const book = response?.book || response;
  const pages = book?.publishedVersion?.pages || book?.pages || [];
  const currentPage = pages[activePage];

  useEffect(() => {
    setActivePage(0);
  }, [id]);

  useEffect(() => {
    if (!book || !pages.length) return;

    const key = `book-progress-${id}`;
    const savedPage = Number(localStorage.getItem(key));

    if (Number.isInteger(savedPage) && savedPage >= 0 && savedPage < pages.length) {
      setActivePage(savedPage);
    }
  }, [id, book?._id, pages.length]);

  useEffect(() => {
    if (pages.length) {
      localStorage.setItem(`book-progress-${id}`, String(activePage));
    }
  }, [id, activePage, pages.length]);

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse space-y-5 py-8">
        <div className="h-5 w-28 rounded bg-gray-200" />
        <div className="h-32 rounded-2xl bg-gray-100" />
        <div className="h-96 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {getErrorMessage(query.error, "Unable to open this book.")}
      </div>
    );
  }

  if (!book) {
    return <div className="py-12 text-center text-gray-500">Book not found.</div>;
  }

  function goToPage(index) {
    setActivePage(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-12 p-2">

      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
      >
        <ArrowLeft size={17} />
        All books
      </Link>

      {/* Book information */}
      <header className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className={`flex items-center gap-4 p-6 sm:p-8 ${
          book.type === "history"
            ? "bg-amber-50"
            : "bg-red-50"
        }`}>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-red-600 shadow-sm">
            <BookOpenText size={30} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-red-600">
              {book.isOfficial ? "OFFICIAL BONNY VERIFY BOOK" : "COMMUNITY BOOK"}
            </p>
            <h1 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
              {book.title}
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              By {book.creator?.name || book.creatorName || book.author?.name || "Community contributor"}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <p className="text-sm leading-7 text-gray-600">
            {book.description}
          </p>
        </div>
      </header>

      {/* Reading progress */}
      {pages.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-gray-500">
            <span>Reading progress</span>
            <span>Page {activePage + 1} of {pages.length}</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-red-600 transition-all duration-300"
              style={{ width: `${((activePage + 1) / pages.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Page content */}
      {currentPage ? (
        <article className="min-h-[400px] rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-9">

          <div className="flex items-center justify-between border-b border-gray-100 pb-5">
            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
              PAGE {activePage + 1}
            </span>
            <BookOpenText size={21} className="text-gray-300" />
          </div>

          <div className="py-7">
            <h2 className="mb-6 text-xl font-bold text-gray-900 sm:text-2xl">
              {currentPage.title || `Page ${activePage + 1}`}
            </h2>

            {currentPage.contentType === "video" ? (
              <div className="space-y-3">
                {currentPage.video?.path || currentPage.videoUrl ? (
                  <div className="overflow-hidden rounded-xl bg-black">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      className="max-h-[500px] w-full"
                      src={currentPage.videoUrl || ""}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    Video is not available.
                  </div>
                )}
              </div>
            ) : book.type === "language" ? (
              <div className="space-y-3">
                {currentPage.languageEntries?.length ? (
                  currentPage.languageEntries.map((entry, index) => (
                    <div
                      key={entry._id || index}
                      className="grid grid-cols-2 gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase text-gray-400">
                          Ibani
                        </p>
                        <p className="mt-2 font-semibold text-gray-900">
                          {entry.ibani}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase text-gray-400">
                          English
                        </p>
                        <p className="mt-2 text-gray-700">
                          {entry.english}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No entries on this page.</p>
                )}
              </div>
            ) : (
              <div className="whitespace-pre-wrap text-sm leading-8 text-gray-700 sm:text-base">
                {currentPage.text || "No content on this page."}
              </div>
            )}

            {currentPage.imageUrls?.map((url, index) => (
              <img
                key={index}
                src={url}
                alt=""
                loading="lazy"
                className="mt-5 w-full rounded-xl object-contain"
              />
            ))}

            {currentPage.imageUrl && (
              <img
                src={currentPage.imageUrl}
                alt=""
                loading="lazy"
                className="mt-5 w-full rounded-xl object-contain"
              />
            )}

            {currentPage.audioUrl && (
              <audio controls preload="none" src={currentPage.audioUrl} className="mt-5 w-full" />
            )}

            {currentPage.videoUrl && currentPage.contentType !== "video" && (
              <video
                controls
                playsInline
                preload="metadata"
                src={currentPage.videoUrl}
                className="mt-5 w-full rounded-xl"
              />
            )}
          </div>

          {/* Page navigation */}
          <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              disabled={activePage === 0}
              onClick={() => goToPage(activePage - 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            {activePage < pages.length - 1 ? (
              <button
                type="button"
                onClick={() => goToPage(activePage + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Next page
                <ChevronRight size={17} />
              </button>
            ) : (
              <span className="text-sm font-semibold text-green-700">
                <CheckCircle2Icon />
                End of book
              </span>
            )}
          </div>
        </article>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          This book has no pages yet.
        </div>
      )}

      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700"
      >
        <ArrowLeft size={17} />
        Return to library
      </Link>
    </div>
  );
}

function CheckCircle2Icon() {
  return <ArrowRight size={16} className="mr-1 inline" />;
}
