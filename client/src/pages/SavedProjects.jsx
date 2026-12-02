import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectCardSkeleton from "../components/ProjectCardSkeleton.jsx";
import api, { reportApiError } from "../services/api.js";

export default function SavedProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/saved", { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setProjects(res.data.projects);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load saved projects");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // When a project is unsaved from this page, remove it from the list
  const handleSaveChange = (id, isSaved) => {
    if (!isSaved) setProjects((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold tracking-tight">Saved projects</h1>
      <p className="mt-1 text-slate-500">Projects you bookmarked to come back to.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {loading ? (
          <>
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
          </>
        ) : projects.length === 0 ? (
          <div className="card col-span-full p-10 text-center">
            <h2 className="text-lg font-semibold">Nothing saved yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Tap the bookmark icon on any project to save it here.
            </p>
            <Link to="/explore" className="btn-primary mt-5">Explore projects</Link>
          </div>
        ) : (
          projects.map((p) => (
            <ProjectCard key={p._id} project={p} onSaveChange={handleSaveChange} />
          ))
        )}
      </div>
    </AppLayout>
  );
}