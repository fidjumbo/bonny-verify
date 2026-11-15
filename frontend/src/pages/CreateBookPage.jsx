import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpenText,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Save,
  CheckCircle2,
} from "lucide-react";
import { bookApi, getErrorMessage } from "../api.js";

function createPage(order, type) {
  return {
    order,
    title: "",
    contentType: "text",
    text: "",
    languageEntries:
      type === "language" ? [{ ibani: "", english: "" }] : [],
  };
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

const labelClass = "mb-2 block text-sm font-medium text-gray-700";

export default function CreateBookPage() {
    const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  const [loadingBook, setLoadingBook] = useState(Boolean(editId));
  const [isPublished, setIsPublished] = useState(false);
  const [bookId, setBookId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "language",
    pages: [createPage(1, "language")],
  });

  const [activePage, setActivePage] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

    useEffect(() => {
    if (!editId) return;

    let cancelled = false;

    async function loadBook() {
      try {
        setLoadingBook(true);
        setError("");

        const response = await bookApi.detail(editId);

        const book =
          response?.data?.data?.book ||
          response?.data?.book ||
          response?.data?.data ||
          response?.data;

        if (!book?._id && !book?.id) {
          throw new Error("Unable to retrieve this book.");
        }

        if (cancelled) return;

        setBookId(book._id || book.id);
        setIsPublished(book.status === "published");

        const sourcePages =
          book.status === "published" && book.publishedVersion?.pages
            ? book.publishedVersion.pages
            : book.pages || [];

        setForm({
          title: book.title || "",
          description: book.description || "",
          type: book.type || "language",
          pages: sourcePages.length
            ? sourcePages.map((page, index) => ({
                ...page,
                order: index + 1,
                contentType: page.contentType || "text",
                text: page.text || "",
                languageEntries:
                  book.type === "language"
                    ? page.languageEntries?.length
                      ? page.languageEntries
                      : [{ ibani: "", english: "" }]
                    : [],
              }))
            : [createPage(1, book.type || "language")],
        });
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, "Unable to load this book."));
        }
      } finally {
        if (!cancelled) setLoadingBook(false);
      }
    }

    loadBook();

    return () => {
      cancelled = true;
    };
  }, [editId]);

  const currentPage = form.pages[activePage];

  function updateBook(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function updatePage(name, value) {
    setForm((current) => ({
      ...current,
      pages: current.pages.map((page, index) =>
        index === activePage ? { ...page, [name]: value } : page
      ),
    }));
  }

  function changeType(type) {
    setForm((current) => ({
      ...current,
      type,
      pages: current.pages.map((page) => ({
        ...page,
        text: "",
        languageEntries:
          type === "language"
            ? page.languageEntries.length
              ? page.languageEntries
              : [{ ibani: "", english: "" }]
            : [],
      })),
    }));
  }

  function addPage() {
    setForm((current) => ({
      ...current,
      pages: [...current.pages, createPage(current.pages.length + 1, current.type)],
    }));

    setActivePage(form.pages.length);
    setError("");
  }

  function removePage() {
    if (form.pages.length === 1) {
      setError("A book must have at least one page.");
      return;
    }

    setForm((current) => ({
      ...current,
      pages: current.pages
        .filter((_, index) => index !== activePage)
        .map((page, index) => ({ ...page, order: index + 1 })),
    }));

    setActivePage(Math.max(0, activePage - 1));
    setError("");
  }

  function addLanguageEntry() {
    updatePage("languageEntries", [
      ...currentPage.languageEntries,
      { ibani: "", english: "" },
    ]);
  }

  function updateLanguageEntry(index, name, value) {
    updatePage(
      "languageEntries",
      currentPage.languageEntries.map((entry, i) =>
        i === index ? { ...entry, [name]: value } : entry
      )
    );
  }

  function removeLanguageEntry(index) {
    updatePage(
      "languageEntries",
      currentPage.languageEntries.filter((_, i) => i !== index)
    );
  }

  async function saveDraft() {

         if (isPublished) {
      setError(
        "This book is already published. Its editing and review process will be enabled after the revision system is ready."
      );
      return;
    }

    setError("");
    setSuccess("");

    if (form.title.trim().length < 2) {
      setError("Enter a book title with at least two characters.");
      return;
    }

    if (form.description.trim().length < 5) {
      setError("Enter a description with at least five characters.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type,
      priceKobo: 0,
      pages: form.pages.map((page, index) => ({
        ...page,
        order: index + 1,
        languageEntries:
          form.type === "language" ? page.languageEntries : [],
        text: form.type === "history" ? page.text : "",
      })),
    };

    try {
      setSaving(true);

      const response = bookId
        ? await bookApi.update(bookId, payload)
        : await bookApi.create(payload);

      const savedBook =
        response?.data?.data ||
        response?.data?.book ||
        response?.data;

      if (!bookId) {
        const newId = savedBook?._id || savedBook?.id;

        if (!newId) {
          throw new Error("Book saved, but its ID could not be retrieved.");
        }

        setBookId(newId);
      }

      setSuccess("Your draft has been saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save your book."));
    } finally {
      setSaving(false);
    }
  }

    if (loadingBook) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-5xl items-center justify-center">
        <p className="text-sm font-medium text-gray-500">
          Loading your book...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-12">

      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-red-600"
      >
        <ArrowLeft size={17} />
        All books
      </Link>

      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
          Community Knowledge
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
         {editId ? "Continue editing your book" : "Create a book"}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
          Preserve the Ibani language and document the history of Bonny Island.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Book information */}
      <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-7">

        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="rounded-xl bg-red-50 p-3 text-red-600">
            <BookOpenText size={23} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Book information</h2>
            <p className="text-xs text-gray-500 sm:text-sm">
              Tell readers what your book is about.
            </p>
          </div>
        </div>

        <div>
          <label className={labelClass}>Book title *</label>
          <input
            className={inputClass}
            value={form.title}
            onChange={(e) => updateBook("title", e.target.value)}
            placeholder="e.g. Everyday Ibani greetings"
            maxLength={180}
          />
        </div>

        <div>
          <label className={labelClass}>Book type *</label>
          <select
            className={inputClass}
            value={form.type}
            onChange={(e) => changeType(e.target.value)}
          >
            <option value="language">Ibani Language</option>
            <option value="history">Bonny Island History</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>{editId
  ? "Continue working on your book from where you stopped."
  : "Preserve the Ibani language and document the history of Bonny Island."}</label>
          <textarea
            className={`${inputClass} min-h-24 resize-y`}
            value={form.description}
            onChange={(e) => updateBook("description", e.target.value)}
            placeholder="What will readers learn from this book?"
            maxLength={3000}
          />
        </div>
      </section>

      {/* Page editor */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Book pages</h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Write your book one page at a time.
            </p>
          </div>

          <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
            Page {activePage + 1} of {form.pages.length}
          </span>
        </div>

        {/* Page navigation */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 p-4">
          {form.pages.map((page, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                setActivePage(index);
                setError("");
              }}
              className={`min-w-10 rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                activePage === index
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-red-300"
              }`}
            >
              {index + 1}
            </button>
          ))}

          <button
            type="button"
            onClick={addPage}
            className="flex min-w-10 items-center justify-center rounded-lg border border-dashed border-red-300 px-3 text-red-600 transition hover:bg-red-50"
            title="Add page"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">

          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-gray-900">
              Page {activePage + 1}
            </h3>

            <button
              type="button"
              onClick={removePage}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-800"
            >
              <Trash2 size={15} />
              Remove page
            </button>
          </div>

          <div>
            <label className={labelClass}>Page title (optional)</label>
            <input
              className={inputClass}
              value={currentPage.title}
              onChange={(e) => updatePage("title", e.target.value)}
              placeholder={`Page ${activePage + 1} title`}
            />
          </div>

          {form.type === "language" ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">
                  Ibani and English entries
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Enter Ibani words and their English meanings.
                </p>
              </div>

              {currentPage.languageEntries.map((entry, index) => (
                <div
                  key={index}
                  className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">
                      Entry {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeLanguageEntry(index)}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      title="Remove entry"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Ibani</label>
                      <input
                        className={inputClass}
                        value={entry.ibani}
                        onChange={(e) =>
                          updateLanguageEntry(index, "ibani", e.target.value)
                        }
                        placeholder="e.g. Wari"
                      />
                    </div>

                    <div>
                      <label className={labelClass}>English meaning</label>
                      <input
                        className={inputClass}
                        value={entry.english}
                        onChange={(e) =>
                          updateLanguageEntry(index, "english", e.target.value)
                        }
                        placeholder="e.g. House"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addLanguageEntry}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-red-300 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <Plus size={17} />
                Add Ibani-English entry
              </button>
            </div>
          ) : (
            <div>
              <label className={labelClass}>History page content</label>
              <textarea
                className={`${inputClass} min-h-64 resize-y leading-7`}
                value={currentPage.text}
                onChange={(e) => updatePage("text", e.target.value)}
                placeholder="Write the history for this page..."
              />
            </div>
          )}

          {/* Previous and next */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              disabled={activePage === 0}
              onClick={() => setActivePage((current) => current - 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            {activePage < form.pages.length - 1 ? (
              <button
                type="button"
                onClick={() => setActivePage((current) => current + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
              >
                Next page
                <ChevronRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                onClick={addPage}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
              >
                <Plus size={17} />
                Add next page
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Save draft */}
      <section className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h3 className="font-semibold text-gray-900">Save your progress</h3>
          <p className="mt-1 text-sm text-gray-500">
            Save as a draft and continue writing whenever you're ready.
          </p>
        </div>

        <button
          type="button"
          onClick={saveDraft}
          disabled={saving || isPublished}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Save size={17} />
           {saving
  ? "Saving..."
  : editId
    ? "Update draft"
    : "Save draft"}
        </button>
      </section>
    </div>
  );
}
