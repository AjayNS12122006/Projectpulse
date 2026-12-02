import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import api, { reportApiError } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function InviteModal({ person, onClose }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/projects", { params: { owner: user._id, limit: 30 }, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setProjects(res.data.projects);
        if (res.data.projects[0]) setSelected(res.data.projects[0]._id);
      })
      .catch((error) => {
        if (!controller.signal.aborted) reportApiError(error, "Could not load your projects");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user._id]);

  const send = async () => {
    setSending(true);
    try {
      await api.post(`/projects/${selected}/invite`, { userId: person._id });
      toast.success(`Invite sent to ${person.name}`);
      onClose();
    } catch (err) {
      reportApiError(err, "Could not send invite");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Invite to project</h2>
            <p className="text-sm text-slate-500">{person.name} (@{person.username})</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5">
          {loading ? (
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
          ) : projects.length === 0 ? (
            <p className="text-sm text-slate-500">
              You have no projects yet. Create one first, then invite people.
            </p>
          ) : (
            <>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Choose a project
              </label>
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className="input">
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button
            onClick={send}
            disabled={sending || !selected}
            className="btn-primary"
          >
            {sending ? "Sending..." : "Send invite"}
          </button>
        </div>
      </div>
    </div>
  );
}