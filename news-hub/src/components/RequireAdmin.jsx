import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { verifySession } from "../services/adminService.js";

export default function RequireAdmin({ children }) {
  const [status, setStatus] = useState("checking");
  const location = useLocation();

  useEffect(() => {
    let active = true;
    verifySession().then((ok) => active && setStatus(ok ? "ok" : "denied"));
    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="py-24 text-center text-slate-500">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
        Checking your session...
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}