import { Link, useLocation } from "react-router-dom";
import { Newspaper, ShieldCheck } from "lucide-react";
import { ADMIN_AVAILABLE, isLoggedIn } from "../services/adminService.js";

export default function Header() {
  useLocation(); // re-render on navigation so the admin link stays up to date
  const loggedIn = isLoggedIn();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Newspaper size={20} />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight">The Dispatch</span>
        </Link>

        <div className="flex items-center gap-4">
          <p className="hidden text-sm text-slate-500 md:block">Stories that move the world forward</p>
          {ADMIN_AVAILABLE && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400"
            >
              <ShieldCheck size={16} />
              {loggedIn ? "Dashboard" : "Admin"}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}