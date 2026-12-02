import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronUp, Trash2, Lightbulb } from "lucide-react";
import api, { reportApiError } from "../services/api.js";
import { timeAgo } from "../utils/helpers.js";

const STATUSES = ["Suggested", "Planned", "In Development", "Completed", "Rejected"];

const statusColors = {
  Suggested: "bg-slate-100 text-slate-700",
  Planned: "bg-blue-50 text-blue-700",
  "In Development": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-rose-50 text-rose-700",
};

export default function ProjectSuggestions({ project, user }) {
  const isOwner = String(project.owner?._id) === String(user?._id);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", description: "" });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(`/projects/${project._id}/suggestions`, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setItems(res.data.suggestions);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load suggestions");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [project._id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setPosting(true);
    try {
      const res = await api.post(`/projects/${project._id}/suggestions`, form);
      setItems((prev) => [res.data.suggestion, ...prev]);
      setForm({ title: "", description: "" });
      toast.success("Suggestion posted");
    } catch (err) {
      reportApiError(err, "Could not post suggestion");
    } finally {
      setPosting(false);
    }
  };

  const vote = async (s) => {
    try {
      const res = await api.post(`/suggestions/${s._id}/vote`);
      setItems((prev) =>
        prev.map((x) =>
          x._id === s._id ? { ...x, isVoted: res.data.isVoted, votesCount: res.data.votesCount } : x
        )
      );
    } catch (err) {
      reportApiError(err, "Could not vote");
    }
  };

  const changeStatus = async (s, status) => {
    try {
      await api.put(`/suggestions/${s._id}`, { status });
      setItems((prev) => prev.map((x) => (x._id === s._id ? { ...x, status } : x)));
      toast.success(`Marked as ${status}`);
    } catch (err) {
      reportApiError(err, "Could not change status");
    }
  };

  const remove = async (s) => {
    if (!window.confirm("Delete this suggestion?")) return;
    try {
      await api.delete(`/suggestions/${s._id}`);
      setItems((prev) => prev.filter((x) => x._id !== s._id));
      toast.success("Suggestion deleted");
    } catch (err) {
      reportApiError(err, "Could not delete suggestion");
    }
  };

  return (
    <section className="card mt-6 p-6 md:p-8">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Lightbulb size={20} className="text-amber-500" /> Feature suggestions ({items.length})
      </h2>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={120}
          placeholder="Suggest a feature, e.g. Add AI-based project recommendations"
          className="input"
        />
        {form.title.trim() && (
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={1000}
            rows={2}
            placeholder="More details (optional)"
            className="input"
          />
        )}
        <div className="flex justify-end">
          <button disabled={posting || !form.title.trim()} className="btn-primary !py-2">
            {posting ? "Posting..." : "Suggest"}
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="h-20 animate-pulse rounded-lg bg-slate-100" />
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-500">No suggestions yet. Be the first to suggest one.</p>
        ) : (
          items.map((s) => {
            const canDelete = isOwner || String(s.user?._id) === String(user?._id);
            return (
              <div key={s._id} className="flex gap-4 rounded-xl border border-slate-200 p-4">
                <button
                  onClick={() => vote(s)}
                  className={`flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-lg border text-sm font-semibold transition ${
                    s.isVoted
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <ChevronUp size={18} />
                  {s.votesCount}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-semibold">{s.title}</h3>
                    {isOwner ? (
                      <select
                        value={s.status}
                        onChange={(e) => changeStatus(s, e.target.value)}
                        className={`rounded-full border-0 px-3 py-1 text-xs font-medium outline-none ${statusColors[s.status]}`}
                      >
                        {STATUSES.map((st) => <option key={st}>{st}</option>)}
                      </select>
                    ) : (
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[s.status]}`}>
                        {s.status}
                      </span>
                    )}
                  </div>

                  {s.description && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{s.description}</p>
                  )}

                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                    <span>
                      by{" "}
                      <Link to={`/u/${s.user?.username}`} className="font-medium text-slate-700 hover:text-indigo-600">
                        {s.user?.name}
                      </Link>{" "}
                      · {timeAgo(s.createdAt)}
                    </span>
                    {canDelete && (
                      <button onClick={() => remove(s)} className="flex items-center gap-1 hover:text-rose-600">
                        <Trash2 size={13} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}