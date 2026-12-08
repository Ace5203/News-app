import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const base = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} gap-1 border-slate-200 bg-white hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <ChevronLeft size={16} /> Previous
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={`${base} ${
            p === page
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-200 bg-white hover:border-slate-400"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} gap-1 border-slate-200 bg-white hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40`}
      >
        Next <ChevronRight size={16} />
      </button>
    </nav>
  );
}