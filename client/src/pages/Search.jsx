import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import UserCard from "../components/UserCard.jsx";
import api, { reportApiError } from "../services/api.js";

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState("projects");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) {
      setProjects([]);
      setUsers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      Promise.all([
        api.get("/projects", { params: { q, limit: 20 }, signal: controller.signal }),
        api.get("/users", { params: { q, limit: 20 }, signal: controller.signal }),
      ])
        .then(([p, u]) => {
          setProjects(p.data.projects);
          setUsers(u.data.users);
        })
        .catch((error) => {
          if (!controller.signal.aborted) reportApiError(error, "Search failed");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  const tabs = [
    { key: "projects", label: `Projects (${projects.length})` },
    { key: "users", label: `Developers (${users.length})` },
  ];

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold tracking-tight">
        {q ? <>Results for "{q}"</> : "Search"}
      </h1>
      {!q && <p className="mt-2 text-slate-500">Type something in the search bar above.</p>}

      {q && (
        <>
          <div className="mb-6 mt-5 flex gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  tab === t.key
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="card h-40 animate-pulse bg-slate-100" />
          ) : tab === "projects" ? (
            projects.length === 0 ? (
              <div className="card p-10 text-center text-slate-500">No projects found.</div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {projects.map((p) => <ProjectCard key={p._id} project={p} />)}
              </div>
            )
          ) : users.length === 0 ? (
            <div className="card p-10 text-center text-slate-500">No developers found.</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {users.map((u) => <UserCard key={u._id} user={u} />)}
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}