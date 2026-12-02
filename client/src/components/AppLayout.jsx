import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import Sidebar from "./Sidebar.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import SearchBar from "./SearchBar.jsx";
import MobileNav from "./MobileNav.jsx";

export default function AppLayout({ children }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2DDD0] bg-[#F7F5EE]/90 px-4 backdrop-blur md:px-8">
          <SearchBar />

          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="relative rounded-xl p-2 text-[#66A3BF] transition hover:bg-[#CFE3E0]/40 hover:text-[#3168A1]"
            >
              <Bell size={20} />
              {unread > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3168A1] px-1 text-[10px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="lg:hidden">
              <Avatar user={user} size="h-9 w-9" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 pb-24 md:px-8 md:pb-8">{children}</main>
      </div>
      <MobileNav username={user?.username} />
    </div>
  );
}