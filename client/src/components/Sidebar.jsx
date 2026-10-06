import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Home, Compass, FolderKanban, Bookmark, Users, Bell, Settings, LogOut, PlusCircle, Pencil,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "./Logo.jsx";

const links = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/my-projects", label: "My Projects", icon: FolderKanban },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/teammates", label: "Find Teammates", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile/edit", label: "Edit Profile", icon: Pencil },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-1 rounded-lg p-1">
          <Link
            to={`/u/${user?.username || user?._id}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 hover:bg-slate-50"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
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