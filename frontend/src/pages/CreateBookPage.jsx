
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import useBookEditor from "../hooks/useBookEditor";

import BookInformation from "../components/books/BookInformation";
import BookPageEditor from "../components/books/BookPageEditor";
import SaveBookDraft from "../components/books/SaveBookDraft";

export default function CreateBookPage() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  const {
    loadingBook,
    isPublished,
    form,
    activePage,
    currentPage,
    error,
    success,
    saving,
    setActivePage,
    setError,
    updateBook,
    updatePage,
    changeType,
    addPage,
    removePage,
    addLanguageEntry,
    updateLanguageEntry,
    removeLanguageEntry,
    saveDraft,
  } = useBookEditor(editId);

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
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-12 p-2">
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

      <BookInformation
        form={form}
        editId={editId}
        updateBook={updateBook}
        changeType={changeType}
      />

      <BookPageEditor
        form={form}
        currentPage={currentPage}
        activePage={activePage}
        setActivePage={setActivePage}
        setError={setError}
        updatePage={updatePage}
        addPage={addPage}
        removePage={removePage}
        addLanguageEntry={addLanguageEntry}
        updateLanguageEntry={updateLanguageEntry}
        removeLanguageEntry={removeLanguageEntry}
      />

      <SaveBookDraft
        saveDraft={saveDraft}
        saving={saving}
        isPublished={isPublished}
        editId={editId}
      />
    </div>
  );
}
