
const categories = [
  { value: "all", label: "All" },
  { value: "users", label: "Users" },
  { value: "jobs", label: "Jobs" },
  { value: "opportunities", label: "Opportunities" },
  { value: "books", label: "Books" },
];

export default function SearchCategoryFilters({
  activeCategory,
  onChange,
}) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-2">
      {categories.map((category) => {
        const active = activeCategory === category.value;

        return (
          <button
            key={category.value}
            type="button"
            onClick={() => onChange(category.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? "bg-red-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:text-red-600"
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
