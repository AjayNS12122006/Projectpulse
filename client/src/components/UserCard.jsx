import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function UserCard({ user }) {
  return (
    <Link
      to={`/u/${user.username}`}
      className="card flex items-start gap-4 p-4 transition hover:shadow-md"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">
        {user.name?.[0]?.toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-semibold">{user.name}</p>
          {user.experience && (
            <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              {user.experience}
            </span>
          )}
        </div>
        <p className="truncate text-sm text-slate-500">@{user.username}</p>
        {user.bio && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{user.bio}</p>}
        {user.college && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <GraduationCap size={13} /> {user.college}
          </p>
        )}
        {user.skills?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {user.skills.slice(0, 4).map((s) => (
              <span key={s} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}