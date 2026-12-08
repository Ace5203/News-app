import { SearchX } from "lucide-react";

export default function EmptyState({ onReset }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <SearchX className="mb-4 text-slate-400" size={48} />
      <h3 className="mb-2 font-serif text-xl font-bold">No articles found</h3>
      <p className="mb-6 max-w-md text-slate-600">
        We couldn't find anything matching your search and category. Try different keywords or clear your filters.
      </p>
      <button
        onClick={onReset}
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Reset Filters
      </button>
    </div>
  );
}