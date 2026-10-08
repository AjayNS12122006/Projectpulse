import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bell } from "lucide-react";
import Sidebar from "./Sidebar.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppLayout({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [unread, setUnread] = useState(0);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  // Check for new notifications now, every 30 seconds, and when the page asks
  useEffect(() => {
    const load = () =>
      api
        .get("/notifications/unread-count")
        .then((res) => setUnread(res.data.count))
        .catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener("pp-notifications", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pp-notifications", load);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur md:px-8">
          <form onSubmit={handleSearch} className="relative w-full max-w-md">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, developers, skills..."
              className="input !bg-slate-50 pl-10"
            />
          </form>
          <div className="flex items-center gap-3">
            <Link to="/notifications" className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              {unread > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white lg:hidden">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}