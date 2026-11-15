
import { useEffect, useState } from "react";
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

export default function useBookEditor(editId) {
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

  return {
    loadingBook,
    isPublished,
    bookId,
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
  };
}
