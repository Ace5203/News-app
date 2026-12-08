import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, User, ExternalLink, FileQuestion } from "lucide-react";
import CoverImage from "../components/CoverImage.jsx";
import ArticleCard from "../components/ArticleCard.jsx";
import { getArticleById, getRelatedArticles } from "../services/newsService.js";
import { formatDate, CATEGORY_STYLES } from "../utils/format.js";

function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <FileQuestion className="mb-4 text-slate-400" size={56} />
      <h1 className="mb-2 font-serif text-3xl font-bold">Article not found</h1>
      <p className="mb-6 text-slate-600">The article you're looking for doesn't exist or may have been removed.</p>
      <Link to="/" className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
        Back to Articles
      </Link>
    </div>
  );
}

export default function ArticleDetail({ notFound = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(!notFound);

  useEffect(() => {
    if (notFound) return;
    let active = true;
    setLoading(true);
    window.scrollTo({ top: 0 });
    getArticleById(id)
      .then(async (found) => {
        if (!active) return;
        setArticle(found);
        setRelated(found ? await getRelatedArticles(found, 3) : []);
      })
      .catch(() => active && setArticle(null))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, notFound]);

  if (notFound) return <NotFound />;

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
        Loading article...
      </div>
    );
  }

  if (!article) return <NotFound />;

  const paragraphs = (article.content || "").split(/\n\n+/).filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <button
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={18} /> Back to Articles
      </button>

      <article>
        <span
          className={`mb-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
            CATEGORY_STYLES[article.category] || "bg-slate-100 text-slate-700"
          }`}
        >
          {article.category}
        </span>
        <h1 className="mb-4 font-serif text-3xl font-bold leading-tight sm:text-4xl">{article.title}</h1>
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
          <span className="inline-flex items-center gap-2">
            <User size={16} /> {article.author}
          </span>
          <span className="inline-flex items-center gap-2">
            <Calendar size={16} /> {formatDate(article.publishedAt)}
          </span>
        </div>

        <CoverImage
          src={article.image}
          alt={article.title}
          className="mb-10 aspect-[16/9] w-full rounded-2xl shadow-md"
        />

        <div className="space-y-6 font-serif text-lg leading-8 text-slate-800">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
          >
            Read the full story at the source <ExternalLink size={16} />
          </a>
        )}
      </article>

      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-10">
          <h2 className="mb-6 font-serif text-2xl font-bold">Related Articles</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}