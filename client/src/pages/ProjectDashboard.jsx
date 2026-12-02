import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Eye, Heart, MessageCircle, Users, UserPlus, UsersRound, ArrowLeft,
} from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import api, { reportApiError } from "../services/api.js";

const shortDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

export default function ProjectDashboard() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    api
      .get(`/projects/${id}/analytics`, { signal: controller.signal })
      .then((res) => setData(res.data))
      .catch((err) => {
        if (controller.signal.aborted) return;
        const msg = err.response?.data?.message || "Could not load analytics";
        setError(msg);
        reportApiError(err, "Could not load analytics");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <div className="card h-96 animate-pulse bg-slate-100" />
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout>
        <div className="card p-10 text-center">
          <h1 className="text-lg font-semibold">{error || "Analytics unavailable"}</h1>
          <Link to="/home" className="btn-primary mt-5">Back to feed</Link>
        </div>
      </AppLayout>
    );
  }

  const { totals, viewsByDay, project } = data;
  const max = Math.max(...viewsByDay.map((d) => d.count), 1);
  const last14 = viewsByDay.reduce((sum, d) => sum + d.count, 0);

  const stats = [
    { label: "Total views", value: totals.views, icon: Eye },
    { label: "Likes", value: totals.likes, icon: Heart },
    { label: "Comments", value: totals.comments, icon: MessageCircle },
    { label: "Followers", value: totals.followers, icon: Users },
    {
      label: "Join requests",
      value: totals.joinRequests,
      icon: UserPlus,
      note: `${totals.pendingRequests} pending`,
    },
    { label: "Contributors", value: totals.contributors, icon: UsersRound },
  ];

  return (
    <AppLayout>
      <Link
        to={`/projects/${id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} /> Back to project
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
      <p className="mt-1 text-slate-500">{project.name}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-slate-500">
                {label}
                {note && <span className="text-slate-400"> · {note}</span>}
              </p>
            </div>
          </div>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Views, last 14 days</h2>
          <p className="text-sm text-slate-500">{last14} views in this period</p>
        </div>

        <div className="mt-6 flex h-52 items-end gap-1.5 sm:gap-2">
          {viewsByDay.map((d) => (
            <div
              key={d.date}
              className="group flex h-full flex-1 flex-col items-center justify-end"
              title={`${shortDate(d.date)}: ${d.count} views`}
            >
              <span className="mb-1 text-[11px] font-semibold text-slate-600">
                {d.count > 0 ? d.count : ""}
              </span>
              <div
                className="w-full rounded-t-md bg-indigo-500 transition group-hover:bg-indigo-600"
                style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count > 0 ? 4 : 2 }}
              />
            </div>
          ))}
        </div>

        <div className="mt-2 flex gap-1.5 sm:gap-2">
          {viewsByDay.map((d, i) => (
            <span
              key={d.date}
              className="flex-1 text-center text-[10px] text-slate-400"
            >
              {i % 2 === 0 ? shortDate(d.date) : ""}
            </span>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-400">Days are counted in UTC.</p>
      </section>
    </AppLayout>
  );
}