import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Home, Compass, FolderKanban, Bookmark, Users, Bell, Settings, LogOut, PlusCircle, Pencil, MessageSquare,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import Logo from "./Logo.jsx";
import Avatar from "./Avatar.jsx";
import api from "../services/api.js";
import { useEffect, useState } from "react";

const links = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/my-projects", label: "My Projects", icon: FolderKanban },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/teammates", label: "Find Teammates", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/profile/edit", label: "Edit Profile", icon: Pencil },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const loadUnread = () =>
      api.get("/chat/unread-count").then((response) => setUnread(response.data.count)).catch(() => {});
    loadUnread();
    const timer = setInterval(loadUnread, 30000);
    socket?.on("message:new", loadUnread);
    socket?.on("message:read", loadUnread);
    return () => {
      clearInterval(timer);
      socket?.off("message:new", loadUnread);
      socket?.off("message:read", loadUnread);
    };
  }, [socket]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-[#E2DDD0] bg-white dark:border-slate-700 dark:bg-slate-900 lg:flex">
      <div className="flex h-20 items-center px-4">
        <Logo />
      </div>

      <div className="px-3">
        <Link
          to="/create"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3168A1] px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-[#3168A1]/20 transition hover:bg-[#265382]"
        >
          <PlusCircle size={18} /> New project
        </Link>
      </div>

      <nav className="mt-5 flex-1 space-y-1.5 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#3168A1] text-white shadow-md shadow-[#3168A1]/20"
                  : "text-[#66A3BF] hover:bg-[#CFE3E0]/30 hover:text-[#3168A1]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className="shrink-0" />
                <span>{label}</span>
                {to === "/messages" && unread > 0 && (
                  <span
                    className={`ml-auto flex min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                      isActive ? "bg-white/20 text-white" : "bg-[#CFE3E0] text-[#3168A1]"
                    }`}
                  >
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E2DDD0] p-3 dark:border-slate-700">
        <div className="flex items-center gap-2 rounded-xl p-1.5">
          <Link
            to={`/u/${user?.username || user?._id}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 transition hover:bg-[#CFE3E0]/30"
          >
            <Avatar user={user} size="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#1C2833] dark:text-slate-100">{user?.name}</p>
              <p className="truncate text-xs text-[#566573] dark:text-slate-400">@{user?.username}</p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            title="Log out"
            className="rounded-xl border border-[#E2DDD0] bg-white p-2 text-[#66A3BF] transition hover:bg-[#CFE3E0]/30 hover:text-[#3168A1] dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:hover:text-[#66A3BF]"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}