import localArticles from "../data/articles.json";
import { CATEGORY_IMAGES } from "../utils/format.js";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const API_KEY = import.meta.env.VITE_NEWS_API_KEY;

// Source priority: backend API > NewsAPI > local articles.json
export const USE_BACKEND = Boolean(API_URL);
export const USE_NEWS_API = !USE_BACKEND && Boolean(API_KEY);

export const CATEGORIES = [
  "All",
  "Technology",
  "Science",
  "Health",
  "Business",
  "Design",
  "Politics",
  "Soccer",
  "Entertainment",
  "Travel",
  "Education",
];

const BASE = "https://newsapi.org/v2";
let cache = null;

// NewsAPI only: categories it supports natively, and keyword searches for the rest.
const NEWSAPI_NATIVE = {
  Technology: "technology",
  Science: "science",
  Health: "health",
  Business: "business",
  Entertainment: "entertainment",
};
const NEWSAPI_KEYWORDS = {
  Design: "design",
  Politics: "politics",
  Soccer: "soccer OR football",
  Travel: "travel",
  Education: "education",
};

// Only for local JSON / NewsAPI:
// true  = every article uses its category's image
// false = only use the category image when an article has no image of its own
// Backend articles always keep their own uploaded image and fall back to the category image if they have none.
const FORCE_CATEGORY_IMAGES = true;

function hashId(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return `n${Math.abs(h)}`;
}

function normalize(a, category) {
  return {
    id: hashId(a.url),
    title: a.title,
    excerpt: a.description || "",
    content: [a.description, (a.content || "").replace(/\s*\[\+\d+ chars\]$/, "")]
      .filter(Boolean)
      .join("\n\n"),
    category,
    author: a.author || a.source?.name || "Staff Reporter",
    publishedAt: a.publishedAt,
    image: a.urlToImage,
    url: a.url,
  };
}

async function fetchFromNewsApi() {
  const requests = CATEGORIES.filter((c) => c !== "All").map(async (category) => {
    const native = NEWSAPI_NATIVE[category];
    const url = native
      ? `${BASE}/top-headlines?category=${native}&language=en&pageSize=12&apiKey=${API_KEY}`
      : `${BASE}/everything?q=${encodeURIComponent(
          NEWSAPI_KEYWORDS[category] || category
        )}&language=en&sortBy=publishedAt&pageSize=12&apiKey=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`NewsAPI error ${res.status}`);
    const data = await res.json();
    return (data.articles || [])
      .filter((a) => a.title && a.title !== "[Removed]" && a.url)
      .map((a) => normalize(a, category));
  });

  const merged = (await Promise.all(requests)).flat();
  const seen = new Set();
  return merged.filter((a) => (seen.has(a.id) ? false : seen.add(a.id)));
}

async function fetchFromBackend() {
  let res;
  try {
    res = await fetch(`${API_URL}/api/articles`);
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  return res.json();
}

function applyCategoryImages(list) {
  const forced = FORCE_CATEGORY_IMAGES && !USE_BACKEND;
  return list.map((a) => ({
    ...a,
    hasCustomImage: Boolean(a.image),
    image: forced
      ? CATEGORY_IMAGES[a.category] || a.image
      : a.image || CATEGORY_IMAGES[a.category],
  }));
}

export function clearArticlesCache() {
  cache = null;
}

export async function getArticles() {
  if (cache) return cache;
  const raw = USE_BACKEND
    ? await fetchFromBackend()
    : USE_NEWS_API
    ? await fetchFromNewsApi()
    : localArticles;
  cache = applyCategoryImages(raw);
  return cache;
}

export async function getArticleById(id) {
  const all = await getArticles();
  return all.find((a) => String(a.id) === String(id)) || null;
}

export async function getRelatedArticles(article, limit = 3) {
  const all = await getArticles();
  return all
    .filter((a) => a.category === article.category && a.id !== article.id)
    .slice(0, limit);
}