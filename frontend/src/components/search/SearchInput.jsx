import { Search } from "lucide-react";

export default function SearchInput({ value, onChange, onSubmit }) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search
          size={20}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          value={value}
          onChange={onChange}
          placeholder="Search users, jobs, opportunities and books..."
          minLength={2}
          maxLength={100}
          className="w-full rounded-xl border-0 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-red-100"
        />
      </div>

      <button
        type="submit"
        className="rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        Search
      </button>
    </form>
  );
}