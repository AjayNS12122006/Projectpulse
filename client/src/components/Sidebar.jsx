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
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>

      <div className="px-3">
        <Link to="/create" className="btn-primary w-full">
          <PlusCircle size={18} /> New project
        </Link>
      </div>

      <nav className="mt-4 flex-1 space-y-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon size={19} /> {label}
            {to === "/messages" && unread > 0 && (
              <span className="ml-auto rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-1 rounded-lg p-1">
          <Link
            to={`/u/${user?.username || user?._id}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 hover:bg-slate-50"
          >
            <Avatar user={user} size="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">@{user?.username}</p>
            </div>
          </Link>
          <button onClick={handleLogout} title="Log out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}