
import SearchResultCard from "./SearchResultCard.jsx";

const sections = [
  {
    key: "users",
    label: "Users",
    type: "user",
  },
  {
    key: "jobs",
    label: "Jobs",
    type: "job",
  },
  {
    key: "opportunities",
    label: "Opportunities",
    type: "opportunity",
  },
  {
    key: "books",
    label: "Books",
    type: "book",
  },
];

export default function SearchResults({
  results,
  activeCategory,
}) {
  const visibleSections = sections.filter(
    (section) =>
      activeCategory === "all" ||
      activeCategory === section.key
  );

  return (
    <div className="space-y-7">
      {visibleSections.map((section) => {
        const items = results[section.key] || [];

        if (items.length === 0) return null;

        return (
          <section key={section.key} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {section.label}
              </h2>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                {items.length}
              </span>
            </div>

            <div className="grid gap-3">
              {items.map((item, index) => (
                <SearchResultCard
                  key={item._id || item.id || `${section.key}-${index}`}
                  result={item}
                  type={section.type}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
