import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Heart, MessageCircle, Users, UserPlus, Bookmark, Trash2 } from "lucide-react";
import api, { reportApiError } from "../services/api.js";
import { timeAgo, gradientFor } from "../utils/helpers.js";
import Avatar from "./Avatar.jsx";

export default function ProjectCard({ project, onSaveChange, onDelete }) {
  const {
    _id, name, description, image, technologies = [], status, owner,
    likesCount, commentsCount, followersCount, lookingForMembers, createdAt,
  } = project;

  const [saved, setSaved] = useState(!!project.isSaved);

  const toggleSave = async () => {
    try {
      const res = await api.post(`/projects/${_id}/save`);
      setSaved(res.data.isSaved);
      toast.success(res.data.isSaved ? "Saved" : "Removed from saved");
      onSaveChange?.(_id, res.data.isSaved);
    } catch (err) {
      reportApiError(err, "Could not save project");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this project? Its comments, updates and suggestions will be removed too.")) return;
    try {
      await api.delete(`/projects/${_id}`);
      toast.success("Project deleted");
      onDelete?.(_id);
    } catch (err) {
      reportApiError(err, "Could not delete project");
    }
  };

  return (
    <article className="card overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="p-4 pb-0">
        <div className="flex items-center justify-between gap-3">
          <Link to={`/u/${owner?.username}`} className="flex min-w-0 items-center gap-2.5">
            <Avatar user={owner} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-[var(--text-main)]">{owner?.name}</p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                @{owner?.username} · {timeAgo(createdAt)}
              </p>
            </div>
          </Link>
        </div>
      </div>

      <Link to={`/projects/${_id}`} className="relative block mt-3">
        {image ? (
          <img src={image} alt={name} className="h-32 w-full object-cover" />
        ) : (
          <div className={`relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-r ${gradientFor(name)}`}>
            <span className="select-none text-[4rem] font-black leading-none tracking-[-0.08em] text-white/20">
              {name?.[0]?.toUpperCase()}
            </span>
            <span className="absolute right-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-800 shadow-sm ring-1 ring-white/70">
              {status}
            </span>
          </div>
        )}
        {image && (
          <span className="absolute right-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-800 shadow-sm ring-1 ring-white/70">
            {status}
          </span>
        )}
      </Link>

      <div className="p-4 pt-3">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/projects/${_id}`} className="text-lg font-bold tracking-tight text-[var(--text-main)] hover:text-[var(--primary)]">
            {name}
          </Link>
          {lookingForMembers && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#CFE3E0] px-2 py-1 text-[10px] font-semibold text-[#3168A1]">
              <UserPlus size={12} /> Looking for team
            </span>
          )}
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--text-muted)]">{description}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {technologies.slice(0, 5).map((t) => (
            <span key={t} className="rounded-full bg-[#CFE3E0]/60 px-2.5 py-1 text-[11px] font-medium text-[#1E4065] ring-1 ring-[#CFE3E0]">
              {t}
            </span>
          ))}
          {technologies.length > 5 && (
            <span className="px-1 py-1 text-[11px] font-medium text-[var(--text-muted)]">+{technologies.length - 5}</span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3">
          <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] sm:gap-3.5">
            <button type="button" className="flex items-center gap-1.5 transition hover:text-[var(--primary)]">
              <Heart size={15} />
              <span>{likesCount}</span>
            </button>
            <button type="button" className="flex items-center gap-1.5 transition hover:text-[var(--primary)]">
              <MessageCircle size={15} />
              <span>{commentsCount}</span>
            </button>
            <span className="flex items-center gap-1.5">
              <Users size={15} />
              <span>{followersCount}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                title="Delete project"
                aria-label={`Delete ${name}`}
                className="text-[var(--text-muted)] transition hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={toggleSave}
              title={saved ? "Remove from saved" : "Save project"}
              className={`transition hover:text-[var(--primary)] ${saved ? "text-[var(--primary)]" : "text-[var(--text-muted)]"}`}
            >
              <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}