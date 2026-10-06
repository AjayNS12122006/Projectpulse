import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { PlusCircle } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import ProjectCardSkeleton from "../components/ProjectCardSkeleton.jsx";
import api from "../services/api.js";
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

  const fetchProjects = async (pageToLoad, replace) => {
    try {
      const params = { sort, page: pageToLoad, limit: 6 };
      if (category) params.category = category;
      const res = await api.get("/projects", { params });
      setProjects((prev) => (replace ? res.data.projects : [...prev, ...res.data.projects]));
      setPage(res.data.page);
      setPages(res.data.pages);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load projects");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProjects(1, true);
  }, [sort, category]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchProjects(page + 1, false);
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-slate-500">Discover what the community is building.</p>
        </div>
        <Link to="/create" className="btn-primary">
          <PlusCircle size={18} /> <span className="hidden sm:inline">New project</span>
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_260px]">
        {/* Feed */}
        <section>
          <div className="mb-5 flex gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setSort(t.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  sort === t.key
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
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
          <div className="card sticky top-24 p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Browse by category</h2>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setCategory("")}
                className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                  category === "" ? "bg-indigo-50 font-medium text-indigo-700" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All categories
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                    category === c ? "bg-indigo-50 font-medium text-indigo-700" : "text-slate-600 hover:bg-slate-100"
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