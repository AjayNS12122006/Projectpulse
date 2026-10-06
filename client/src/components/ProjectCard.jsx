import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Heart, MessageCircle, Users, UserPlus, Bookmark } from "lucide-react";
import api from "../services/api.js";
import { timeAgo, statusStyles, gradientFor } from "../utils/helpers.js";

export default function ProjectCard({ project, onSaveChange }) {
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
      toast.error(err.response?.data?.message || "Could not save project");
    }
  };

  return (
    <article className="card overflow-hidden transition hover:shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link to={`/u/${owner?.username}`} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
            {owner?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">{owner?.name}</p>
            <p className="text-xs text-slate-500">
              @{owner?.username} · {timeAgo(createdAt)}
            </p>
          </div>
        </Link>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}>
          {status}
        </span>
      </div>

      {/* Cover */}
      <Link to={`/projects/${_id}`}>
        {image ? (
          <img src={image} alt={name} className="h-56 w-full object-cover" />
        ) : (
          <div className={`flex h-56 items-center justify-center bg-gradient-to-br ${gradientFor(name)}`}>
            <span className="text-6xl font-bold text-white/80">{name?.[0]?.toUpperCase()}</span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/projects/${_id}`} className="text-lg font-semibold hover:text-indigo-600">
            {name}
          </Link>
          {lookingForMembers && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
              <UserPlus size={13} /> Looking for team
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-600">{description}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {technologies.slice(0, 5).map((t) => (
            <span key={t} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {t}
            </span>
          ))}
          {technologies.length > 5 && (
            <span className="px-1 py-1 text-xs text-slate-500">+{technologies.length - 5}</span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div className="flex items-center gap-5 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Heart size={17} /> {likesCount}</span>
            <span className="flex items-center gap-1.5"><MessageCircle size={17} /> {commentsCount}</span>
            <span className="flex items-center gap-1.5"><Users size={17} /> {followersCount}</span>
            <button
              onClick={toggleSave}
              title={saved ? "Remove from saved" : "Save project"}
              className={`transition hover:text-indigo-600 ${saved ? "text-indigo-600" : ""}`}
            >
              <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
          <Link to={`/projects/${_id}`} className="text-sm font-semibold text-indigo-600 hover:underline">
            View project
          </Link>
        </div>
      </div>
    </article>
  );
}