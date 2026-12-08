import { useEffect, useMemo, useState } from "react";
import SearchBar from "../components/SearchBar.jsx";
import CategoryFilter from "../components/CategoryFilter.jsx";
import ArticleCard from "../components/ArticleCard.jsx";
import Pagination from "../components/Pagination.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { getArticles, USE_NEWS_API } from "../services/newsService.js";

const PER_PAGE = 6;

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    getArticles()
      .then((data) => active && setArticles(data))
      .catch((err) => active && setError(err.message || "Failed to load articles."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCategory = category === "All" || a.category === category;
      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        (a.excerpt || "").toLowerCase().includes(q) ||
        (a.content || "").toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [articles, query, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const handleQuery = (value) => {
    setQuery(value);
    setPage(1);
  };
  const handleCategory = (value) => {
    setCategory(value);
    setPage(1);
  };
  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setPage(1);
  };
  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <section className="mb-8">
        <h1 className="mb-2 font-serif text-3xl font-bold sm:text-4xl">Latest Stories</h1>
        <p className="mb-6 text-slate-600">
          Fresh reporting on technology, science, health, business and design.
          {USE_NEWS_API ? " (Live from NewsAPI)" : ""}
        </p>
        <div className="space-y-4">
          <SearchBar value={query} onChange={handleQuery} />
          <CategoryFilter active={category} onChange={handleCategory} />
        </div>
      </section>

      {loading && (
        <div className="py-20 text-center text-slate-500">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
          Loading articles...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>
      )}

      {!loading && !error && filtered.length === 0 && <EmptyState onReset={resetFilters} />}

      {!loading && !error && filtered.length > 0 && (
        <>
          <p className="mb-4 text-sm text-slate-500">
            Showing {visible.length} of {filtered.length} article{filtered.length === 1 ? "" : "s"}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
          <Pagination page={currentPage} totalPages={totalPages} onChange={changePage} />
        </>
      )}
    </div>
  );
}