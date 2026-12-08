import { clearArticlesCache } from "./newsService.js";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "newshub_admin_token";

export const ADMIN_AVAILABLE = Boolean(API_URL);

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function logout() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) logout();

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

async function mutate(path, options) {
  const data = await request(path, options);
  clearArticlesCache();
  return data;
}

export async function login(email, password) {
  const data = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function verifySession() {
  if (!getToken()) return false;
  try {
    await request("/api/auth/me");
    return true;
  } catch {
    return false;
  }
}

// formData is a FormData object (text fields + optional "image" file)
export const createArticle = (formData) =>
  mutate("/api/articles", { method: "POST", body: formData });

export const updateArticle = (id, formData) =>
  mutate(`/api/articles/${id}`, { method: "PUT", body: formData });

export const deleteArticle = (id) => mutate(`/api/articles/${id}`, { method: "DELETE" });