import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectCardSkeleton from "../components/ProjectCardSkeleton.jsx";
import api, { reportApiError } from "../services/api.js";
import { CATEGORIES, STATUSES } from "../utils/constants.js";

export default function Explore() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [team, setTeam] = useState(false);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const params = { limit: 30 };
    if (category) params.category = category;
    if (status) params.status = status;
    if (team) params.lookingForMembers = "true";
    api
      .get("/projects", { params, signal: controller.signal })
      .then((res) => setProjects(res.data.projects))
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load projects");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, status, team]);

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold tracking-tight">Explore projects</h1>
      <p className="mt-1 text-slate-500">Filter by category, status, or who needs teammates.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input !w-auto">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={team}
            onChange={(e) => setTeam(e.target.checked)}
            className="h-4 w-4 accent-indigo-600"
          />
          Looking for teammates
        </label>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {loading ? (
          <>
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
          </>
        ) : projects.length === 0 ? (
          <div className="card col-span-full p-10 text-center text-slate-500">
            No projects match these filters.
          </div>
        ) : (
          projects.map((p) => <ProjectCard key={p._id} project={p} />)
        )}
      </div>
    </AppLayout>
  );
}