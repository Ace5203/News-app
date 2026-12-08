import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import Home from "./pages/Home.jsx";
import ArticleDetail from "./pages/ArticleDetail.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminArticleForm from "./pages/AdminArticleForm.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:id" element={<ArticleDetail />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/new"
            element={
              <RequireAdmin>
                <AdminArticleForm />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/edit/:id"
            element={
              <RequireAdmin>
                <AdminArticleForm />
              </RequireAdmin>
            }
          />

          <Route path="*" element={<ArticleDetail notFound />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} The Dispatch. All rights reserved.
      </footer>
    </div>
  );
}