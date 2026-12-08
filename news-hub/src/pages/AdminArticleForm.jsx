import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";
import { CATEGORIES, getArticleById, clearArticlesCache } from "../services/newsService.js";
import { createArticle, updateArticle } from "../services/adminService.js";

const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c !== "All");
const MAX_IMAGE_MB = 5;
const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  title: "",
  excerpt: "",
  content: "",
  category: CATEGORY_OPTIONS[0],
  author: "",
  publishedAt: today(),
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

export default function AdminArticleForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [currentImage, setCurrentImage] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the article when editing
  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    clearArticlesCache();
    getArticleById(id)
      .then((a) => {
        if (!active) return;
        if (!a) {
          setError("Article not found.");
          return;
        }
        setForm({
          title: a.title,
          excerpt: a.excerpt,
          content: a.content,
          category: a.category,
          author: a.author,
          publishedAt: String(a.publishedAt).slice(0, 10),
        });
        setCurrentImage(a.hasCustomImage ? a.image : "");
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  // Local preview for a newly chosen file
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const setField = (name) => (e) => setForm((prev) => ({ ...prev, [name]: e.target.value }));

  const handleFile = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith("image/")) {
      setError("Please choose an image file.");
      e.target.value = "";
      return;
    }
    if (picked.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Image must be smaller than ${MAX_IMAGE_MB} MB.`);
      e.target.value = "";
      return;
    }
    setError("");
    setFile(picked);
    setRemoveImage(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (file) data.append("image", file);
      else if (removeImage) data.append("removeImage", "true");

      if (isEdit) await updateArticle(id, data);
      else await createArticle(data);

      navigate("/admin");
    } catch (err) {
      if (err.status === 401) {
        navigate("/admin/login");
        return;
      }
      setError(err.errors?.length ? err.errors.join(" · ") : err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
        Loading article...
      </div>
    );
  }

  const shownImage = preview || (!removeImage ? currentImage : "");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        to="/admin"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={18} /> Back to dashboard
      </Link>

      <h1 className="mb-8 font-serif text-3xl font-bold">{isEdit ? "Edit article" : "New article"}</h1>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="title"
            type="text"
            required
            maxLength={200}
            value={form.title}
            onChange={setField("title")}
            className={inputClass}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select id="category" value={form.category} onChange={setField("category")} className={inputClass}>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="publishedAt" className="mb-1 block text-sm font-medium text-slate-700">
              Publication date
            </label>
            <input
              id="publishedAt"
              type="date"
              required
              value={form.publishedAt}
              onChange={setField("publishedAt")}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="author" className="mb-1 block text-sm font-medium text-slate-700">
            Author
          </label>
          <input
            id="author"
            type="text"
            required
            maxLength={100}
            value={form.author}
            onChange={setField("author")}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="excerpt" className="mb-1 block text-sm font-medium text-slate-700">
            Short description
          </label>
          <textarea
            id="excerpt"
            required
            rows={3}
            maxLength={400}
            value={form.excerpt}
            onChange={setField("excerpt")}
            className={inputClass}
          />
          <p className="mt-1 text-right text-xs text-slate-400">{form.excerpt.length}/400</p>
        </div>

        <div>
          <label htmlFor="content" className="mb-1 block text-sm font-medium text-slate-700">
            Full content
          </label>
          <textarea
            id="content"
            required
            rows={12}
            value={form.content}
            onChange={setField("content")}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-400">Separate paragraphs with a blank line.</p>
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">Cover image</span>

          <div className="flex flex-wrap items-start gap-4">
            <div className="flex h-32 w-52 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
              {shownImage ? (
                <img src={shownImage} alt="Cover preview" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus size={32} />
              )}
            </div>

            <div className="space-y-3 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:border-slate-400">
                <ImagePlus size={16} /> {file || currentImage ? "Choose another image" : "Choose an image"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} className="hidden" />
              </label>
              <p className="text-slate-500">
                JPG, PNG, WEBP or GIF, up to {MAX_IMAGE_MB} MB. Without an image, the category's default image is used.
              </p>
              {isEdit && currentImage && !file && (
                <label className="flex items-center gap-2 text-slate-700">
                  <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                  Remove the current image
                </label>
              )}
              {file && (
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-slate-500 underline hover:text-slate-800"
                >
                  Cancel new image
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
          <Link
            to="/admin"
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-400"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "Saving..." : isEdit ? "Save changes" : "Publish article"}
          </button>
        </div>
      </form>
    </div>
  );
}