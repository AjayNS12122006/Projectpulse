import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Heart, Trash2, PlusCircle, X } from "lucide-react";
import api, { reportApiError } from "../services/api.js";
import { timeAgo } from "../utils/helpers.js";

const emptyForm = { title: "", description: "", progress: 0, technologies: "", images: "" };

const Progress = ({ value }) => (
  <div className="flex items-center gap-3">
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${value}%` }} />
    </div>
    <span className="w-10 text-right text-xs font-semibold text-slate-600">{value}%</span>
  </div>
);

export default function ProjectUpdates({ project, user }) {
  const isOwner = String(project.owner?._id) === String(user?._id);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(`/projects/${project._id}/updates`, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setUpdates(res.data.updates);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load updates");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [project._id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openForm = () => {
    // Start the slider at the latest progress
    setForm({ ...emptyForm, progress: updates[0]?.progress || 0 });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const res = await api.post(`/projects/${project._id}/updates`, {
        ...form,
        progress: Number(form.progress),
      });
      setUpdates((prev) => [res.data.update, ...prev]);
      setShowForm(false);
      toast.success("Update posted");
    } catch (err) {
      reportApiError(err, "Could not post update");
    } finally {
      setPosting(false);
    }
  };

  const like = async (u) => {
    try {
      const res = await api.post(`/updates/${u._id}/like`);
      setUpdates((prev) =>
        prev.map((x) =>
          x._id === u._id ? { ...x, isLiked: res.data.isLiked, likesCount: res.data.likesCount } : x
        )
      );
    } catch (err) {
      reportApiError(err, "Could not like update");
    }
  };

  const remove = async (u) => {
    if (!window.confirm("Delete this update?")) return;
    try {
      await api.delete(`/updates/${u._id}`);
      setUpdates((prev) => prev.filter((x) => x._id !== u._id));
      toast.success("Update deleted");
    } catch (err) {
      reportApiError(err, "Could not delete update");
    }
  };

  const dayNumber = (date) =>
    Math.max(
      1,
      Math.floor((new Date(date) - new Date(project.createdAt)) / 86400000) + 1
    );

  return (
    <section className="card mt-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Updates ({updates.length})</h2>
        {isOwner && !showForm && (
          <button onClick={openForm} className="btn-primary !py-2">
            <PlusCircle size={16} /> Post update
          </button>
        )}
      </div>

      {updates.length > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-medium text-slate-500">Overall progress</p>
          <Progress value={updates[0].progress} />
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">New update</h3>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-200">
              <X size={16} />
            </button>
          </div>

          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            maxLength={100}
            placeholder="Authentication completed"
            className="input"
          />
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            maxLength={2000}
            rows={3}
            placeholder="What did you build or learn?"
            className="input"
          />

          <div>
            <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">
              Progress <span className="text-indigo-600">{form.progress}%</span>
            </label>
            <input
              type="range"
              name="progress"
              min={0}
              max={100}
              step={5}
              value={form.progress}
              onChange={handleChange}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              name="technologies"
              value={form.technologies}
              onChange={handleChange}
              placeholder="Technologies (comma separated)"
              className="input"
            />
            <input
              name="images"
              value={form.images}
              onChange={handleChange}
              placeholder="Image links (comma separated)"
              className="input"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
            <button disabled={posting} className="btn-primary">
              {posting ? "Posting..." : "Post update"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
        ) : updates.length === 0 ? (
          <p className="text-sm text-slate-500">
            {isOwner ? "No updates yet. Post your first one." : "No updates yet."}
          </p>
        ) : (
          <ol className="relative space-y-6 border-l-2 border-slate-100 pl-6">
            {updates.map((u) => (
              <li key={u._id} className="relative">
                <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-indigo-600 ring-4 ring-white" />
                <p className="text-xs font-semibold text-indigo-600">
                  Day {dayNumber(u.createdAt)}{" "}
                  <span className="font-normal text-slate-500">· {timeAgo(u.createdAt)}</span>
                </p>
                <h3 className="mt-1 font-semibold">{u.title}</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{u.description}</p>

                {u.images?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {u.images.map((src) => (
                      <img
                        key={src}
                        src={src}
                        alt=""
                        loading="lazy"
                        className="h-32 rounded-lg object-cover ring-1 ring-slate-200"
                      />
                    ))}
                  </div>
                )}

                {u.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {u.technologies.map((t) => (
                      <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3">
                  <Progress value={u.progress} />
                </div>

                <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                  <button
                    onClick={() => like(u)}
                    className={`flex items-center gap-1 hover:text-rose-600 ${u.isLiked ? "text-rose-600" : ""}`}
                  >
                    <Heart size={14} fill={u.isLiked ? "currentColor" : "none"} />
                    {u.likesCount}
                  </button>
                  {isOwner && (
                    <button onClick={() => remove(u)} className="flex items-center gap-1 hover:text-rose-600">
                      <Trash2 size={13} /> Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}