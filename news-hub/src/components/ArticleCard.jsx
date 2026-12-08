import { Link } from "react-router-dom";
import CoverImage from "./CoverImage.jsx";
import { formatDate, CATEGORY_STYLES } from "../utils/format.js";

export default function ArticleCard({ article }) {
  return (
    <Link
      to={`/article/${article.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <CoverImage
          src={article.image}
          alt={article.title}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span
          className={`mb-3 w-fit rounded-full px-3 py-1 text-xs font-semibold ${
            CATEGORY_STYLES[article.category] || "bg-slate-100 text-slate-700"
          }`}
        >
          {article.category}
        </span>
        <h2 className="mb-2 font-serif text-lg font-bold leading-snug group-hover:underline">{article.title}</h2>
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-700">{article.author}</span>
          <span>{formatDate(article.publishedAt)}</span>
        </div>
      </div>
    </Link>
  );
}