import { NavLink } from "react-router-dom";
import { Compass, Home, Plus, User, Users } from "lucide-react";

export default function MobileNav({ username }) {
  const profilePath = username ? `/u/${username}` : "/profile/edit";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2DDD0] bg-[#FFFFFF]/95 backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto flex max-w-md items-end justify-around px-4 pb-1 pt-2">
        <NavLink
          to="/home"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium ${
              isActive ? "text-[#3168A1]" : "text-[#566573]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Home size={18} className={isActive ? "text-[#3168A1]" : "text-[#566573]"} />
              <span>Home</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium ${
              isActive ? "text-[#3168A1]" : "text-[#566573]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Compass size={18} className={isActive ? "text-[#3168A1]" : "text-[#566573]"} />
              <span>Explore</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/create"
          className={({ isActive }) =>
            `-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#3168A1] text-white shadow-lg shadow-[#3168A1]/25 ${
              isActive ? "ring-4 ring-[#CFE3E0]" : ""
            }`
          }
        >
          <Plus size={22} />
        </NavLink>

        <NavLink
          to="/teammates"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium ${
              isActive ? "text-[#3168A1]" : "text-[#566573]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Users size={18} className={isActive ? "text-[#3168A1]" : "text-[#566573]"} />
              <span>Find Teammates</span>
            </>
          )}
        </NavLink>

        <NavLink
          to={profilePath}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[11px] font-medium ${
              isActive ? "text-[#3168A1]" : "text-[#566573]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <User size={18} className={isActive ? "text-[#3168A1]" : "text-[#566573]"} />
              <span>Profile</span>
            </>
          )}
        </NavLink>
      </div>
    </nav>
  );
}
