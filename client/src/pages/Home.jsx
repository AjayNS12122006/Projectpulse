import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectCardSkeleton from "../components/ProjectCardSkeleton.jsx";
import api, { reportApiError } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES } from "../utils/constants.js";

const tabs = [
  { key: "latest", label: "Latest" },
  { key: "trending", label: "Trending" },
];

export default function Home() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sort, setSort] = useState("latest");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const request = useRef(null);

  const fetchProjects = useCallback(async (pageToLoad, replace) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const params = { sort, page: pageToLoad, limit: 6 };
      if (category) params.category = category;
      const res = await api.get("/projects", { params, signal: controller.signal });
      if (controller.signal.aborted) return;
      setProjects((prev) => (replace ? res.data.projects : [...prev, ...res.data.projects]));
      setPage(res.data.page);
      setPages(res.data.pages);
    } catch (err) {
      if (!controller.signal.aborted) reportApiError(err, "Could not load projects");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [sort, category]);

  useEffect(() => {
    setLoading(true);
    fetchProjects(1, true);
    return () => request.current?.abort();
  }, [fetchProjects]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchProjects(page + 1, false);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Discover what the community is building.</p>
        </div>
        <Link to="/create" className="btn-primary">
          <PlusCircle size={18} /> <span className="hidden sm:inline">New project</span>
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_260px]">
        {/* Feed */}
        <section>
          <div className="mb-5 flex gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1.5 shadow-sm">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setSort(t.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  sort === t.key
                    ? "bg-[var(--primary)] text-white shadow-sm"
                    : "text-[var(--text-muted)] hover:bg-[#CFE3E0]/40 hover:text-[var(--primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {loading ? (
              <>
                <ProjectCardSkeleton />
                <ProjectCardSkeleton />
              </>
            ) : projects.length === 0 ? (
              <div className="card p-10 text-center">
                <h2 className="text-lg font-semibold">No projects yet</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {category ? "Nothing in this category yet." : "Be the first to share something."}
                </p>
                <Link to="/create" className="btn-primary mt-5">Create a project</Link>
              </div>
            ) : (
              projects.map((p) => <ProjectCard key={p._id} project={p} />)
            )}
          </div>

          {!loading && page < pages && (
            <div className="mt-6 text-center">
              <button onClick={loadMore} disabled={loadingMore} className="btn-secondary">
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </section>

        {/* Right column: categories */}
        <aside className="hidden lg:block">
          <div className="card sticky top-24 p-5">
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-main)]">Browse by category</h2>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setCategory("")}
                className={`rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  category === "" ? "bg-[#CFE3E0]/60 font-semibold text-[#3168A1]" : "text-[var(--text-muted)] hover:bg-[#CFE3E0]/20"
                }`}
              >
                All categories
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    category === c ? "bg-[#CFE3E0]/60 font-semibold text-[#3168A1]" : "text-[var(--text-muted)] hover:bg-[#CFE3E0]/20"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}