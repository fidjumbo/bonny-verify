import { Plus } from "lucide-react";

export default function BookPageNavigation({
  pages,
  activePage,
  setActivePage,
  addPage,
  setError,
}) {
  return (
    <div className="flex gap-2 overflow-x-auto border-b border-gray-100 p-4">
      {pages.map((page, index) => (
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
  );
}