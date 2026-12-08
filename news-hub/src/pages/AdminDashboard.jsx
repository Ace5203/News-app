import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, LogOut } from "lucide-react";
import CoverImage from "../components/CoverImage.jsx";
import { getArticles, clearArticlesCache } from "../services/newsService.js";
import { deleteArticle, logout } from "../services/adminService.js";
import { formatDate, CATEGORY_STYLES } from "../utils/format.js";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    clearArticlesCache();
    try {
      setArticles(await getArticles());
    } catch (err) {
      setError(err.message || "Failed to load articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (article) => {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    setDeletingId(article.id);
    setError("");
    try {
      await deleteArticle(article.id);
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login");
        return;
      }
      setError(err.message || "Could not delete the article.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Admin dashboard</h1>
          <p className="text-slate-600">
            {loading ? "Loading..." : `${articles.length} article${articles.length === 1 ? "" : "s"} published`}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/new"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Plus size={18} /> New article
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-400"
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {loading && (
        <div className="py-16 text-center text-slate-500">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
          Loading articles...
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="mb-2 font-serif text-xl font-bold">No articles yet</h2>
          <p className="mb-6 text-slate-600">Create your first article to see it on the home page.</p>
          <Link
            to="/admin/new"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            <Plus size={18} /> New article
          </Link>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {articles.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
              <CoverImage src={a.image} alt={a.title} className="h-14 w-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Link to={`/article/${a.id}`} className="block truncate font-semibold hover:underline">
                  {a.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      CATEGORY_STYLES[a.category] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {a.category}
                  </span>
                  <span>{a.author}</span>
                  <span>{formatDate(a.publishedAt)}</span>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  to={`/admin/edit/${a.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-400"
                >
                  <Pencil size={15} /> Edit
                </Link>
                <button
                  onClick={() => handleDelete(a)}
                  disabled={deletingId === a.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={15} /> {deletingId === a.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}