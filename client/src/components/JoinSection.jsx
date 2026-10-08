import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, X, UserPlus, Clock } from "lucide-react";
import api from "../services/api.js";
import JoinProjectModal from "./JoinProjectModal.jsx";

export default function JoinSection({ project, user, onMemberAdded }) {
  const [status, setStatus] = useState(null);
  const [requests, setRequests] = useState([]);
  const [open, setOpen] = useState(false);

  const isOwner = String(project.owner?._id) === String(user?._id);
  const isMember = project.teamMembers?.some((m) => String(m._id) === String(user?._id));

  useEffect(() => {
    if (isOwner) {
      api
        .get(`/projects/${project._id}/requests`)
        .then((res) => setRequests(res.data.requests))
        .catch(() => toast.error("Could not load join requests"));
    } else if (!isMember) {
      api
        .get(`/projects/${project._id}/my-request`)
        .then((res) => setStatus(res.data.status))
        .catch(() => {});
    }
  }, [project._id, isOwner, isMember]);

  const sendRequest = async (form) => {
    try {
      await api.post(`/projects/${project._id}/join`, form);
      setStatus("pending");
      toast.success("Request sent");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send request");
      return false;
    }
  };

  const respond = async (request, newStatus) => {
    try {
      const res = await api.put(`/requests/${request._id}`, { status: newStatus });
      setRequests((prev) => prev.filter((r) => r._id !== request._id));
      if (newStatus === "accepted" && res.data.member) onMemberAdded(res.data.member);
      toast.success(newStatus === "accepted" ? "Member added to the team" : "Request rejected");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update request");
    }
  };

  // Owner view: list of pending requests
  if (isOwner) {
    return (
      <div className="mt-4">
        <p className="text-sm font-semibold text-indigo-800">
          Join requests ({requests.length})
        </p>
        {requests.length === 0 ? (
          <p className="mt-1 text-sm text-indigo-600">No pending requests.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {requests.map((r) => (
              <div key={r._id} className="rounded-lg border border-indigo-100 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/u/${r.user?.username}`}
                      className="font-semibold hover:text-indigo-600"
                    >
                      {r.user?.name}
                    </Link>
                    <span className="ml-2 text-xs text-slate-500">
                      @{r.user?.username} · {r.availability}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => respond(r, "accepted")}
                      className="btn-primary !px-3 !py-1.5"
                    >
                      <Check size={15} /> Accept
                    </button>
                    <button
                      onClick={() => respond(r, "rejected")}
                      className="btn-secondary !px-3 !py-1.5"
                    >
                      <X size={15} /> Reject
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{r.message}</p>
                {r.skills?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Already on the team
  if (isMember) {
    return <p className="mt-3 text-sm font-medium text-emerald-700">You are part of this team.</p>;
  }

  // Everyone else
  return (
    <div className="mt-4">
      {status === "pending" ? (
        <button disabled className="btn-secondary">
          <Clock size={16} /> Request pending
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className="btn-primary">
          <UserPlus size={16} /> {status === "rejected" ? "Request again" : "Join Project"}
        </button>
      )}
      {status === "rejected" && (
        <p className="mt-2 text-xs text-slate-500">Your last request was not accepted.</p>
      )}

      {open && (
        <JoinProjectModal
          projectName={project.name}
          onClose={() => setOpen(false)}
          onSubmit={sendRequest}
        />
      )}
    </div>
  );
}