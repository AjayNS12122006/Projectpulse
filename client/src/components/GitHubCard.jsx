import { useEffect, useState } from "react";
import { Code2, Star, GitFork, CircleDot, Clock, ExternalLink } from "lucide-react";
import api from "../services/api.js";
import { timeAgo } from "../utils/helpers.js";

const Stat = ({ icon: Icon, value, label }) => (
  <div className="flex items-center gap-2">
    <Icon size={16} className="text-slate-400" />
    <span className="font-semibold text-slate-900">{value}</span>
    <span className="text-slate-500">{label}</span>
  </div>
);

export default function GitHubCard({ projectId }) {
  const [repo, setRepo] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    api
      .get(`/projects/${projectId}/github`, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setRepo(res.data.repo);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.data?.message || "Could not load GitHub info");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [projectId]);

  if (loading) {
    return <div className="mt-5 h-28 animate-pulse rounded-xl bg-slate-100" />;
  }

  if (error) {
    return (
      <p className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
        <Code2 size={16} /> {error}
      </p>
    );
  }

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Code2 size={14} /> GitHub repository
          </p>
          <a
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 break-all text-lg font-semibold text-indigo-600 hover:underline"
          >
            {repo.name} <ExternalLink size={15} />
          </a>
          {repo.description && <p className="mt-1 text-sm text-slate-600">{repo.description}</p>}
        </div>
        {repo.language && (
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
            {repo.language}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Stat icon={Star} value={repo.stars} label="stars" />
        <Stat icon={GitFork} value={repo.forks} label="forks" />
        <Stat icon={CircleDot} value={repo.openIssues} label="open issues" />
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          <span className="text-slate-500">Updated {timeAgo(repo.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}