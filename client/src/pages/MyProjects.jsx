import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectCardSkeleton from "../components/ProjectCardSkeleton.jsx";
import api, { reportApiError } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyProjects() {
  const { user } = useAuth();
  const [tab, setTab] = useState("created");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const params = tab === "created" ? { owner: user._id } : { member: user._id };
    api
      .get("/projects", { params: { ...params, limit: 30 }, signal: controller.signal })
      .then((res) => {
        const list =
          tab === "joined"
            ? res.data.projects.filter((p) => String(p.owner?._id) !== String(user._id))
            : res.data.projects;
        setProjects(list);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load projects");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [tab, user._id]);

  const tabs = [
    { key: "created", label: "Created by me" },
    { key: "joined", label: "Joined" },
  ];

  const handleDelete = (projectId) => {
    setProjects((currentProjects) => currentProjects.filter((project) => project._id !== projectId));
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My projects</h1>
          <p className="mt-1 text-slate-500">Projects you built and projects you joined.</p>
        </div>
        <Link to="/create" className="btn-primary">
          <PlusCircle size={18} /> <span className="hidden sm:inline">New project</span>
        </Link>
      </div>

      <div className="mt-6 flex gap-2">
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

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {loading ? (
          <>
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
          </>
        ) : projects.length === 0 ? (
          <div className="card col-span-full p-10 text-center">
            <h2 className="text-lg font-semibold">
              {tab === "created" ? "No projects yet" : "You haven't joined any projects"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {tab === "created"
                ? "Publish your first project."
                : "Send a join request on a project that needs teammates."}
            </p>
            <Link to={tab === "created" ? "/create" : "/explore"} className="btn-primary mt-5">
              {tab === "created" ? "Create a project" : "Explore projects"}
            </Link>
          </div>
        ) : (
          projects.map((p) => (
            <ProjectCard
              key={p._id}
              project={p}
              onDelete={tab === "created" ? handleDelete : undefined}
            />
          ))
        )}
      </div>
    </AppLayout>
  );
}