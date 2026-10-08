import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserPlus, Users, Heart, MessageCircle, Check, X, Bell, CornerDownRight } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import api from "../services/api.js";
import { timeAgo } from "../utils/helpers.js";

const icons = {
  follow_user: { icon: UserPlus, color: "bg-indigo-50 text-indigo-600" },
  follow_project: { icon: Users, color: "bg-indigo-50 text-indigo-600" },
  like: { icon: Heart, color: "bg-rose-50 text-rose-600" },
  comment: { icon: MessageCircle, color: "bg-sky-50 text-sky-600" },
  reply: { icon: CornerDownRight, color: "bg-sky-50 text-sky-600" },
  join_request: { icon: UserPlus, color: "bg-amber-50 text-amber-600" },
  join_accepted: { icon: Check, color: "bg-emerald-50 text-emerald-600" },
  join_rejected: { icon: X, color: "bg-slate-100 text-slate-600" },
};

const refreshBell = () => window.dispatchEvent(new Event("pp-notifications"));

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/notifications")
      .then((res) => setItems(res.data.notifications))
      .catch(() => toast.error("Could not load notifications"))
      .finally(() => setLoading(false));
  }, []);

  const open = async (n) => {
    if (!n.read) {
      setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      api.put(`/notifications/${n._id}/read`).then(refreshBell).catch(() => {});
    }
    if (n.project?._id) navigate(`/projects/${n.project._id}`);
    else if (n.sender?.username) navigate(`/u/${n.sender.username}`);
  };

  const markAll = async () => {
    try {
      await api.put("/notifications/read-all");
      setItems((prev) => prev.map((x) => ({ ...x, read: true })));
      refreshBell();
    } catch {
      toast.error("Could not update notifications");
    }
  };

  const hasUnread = items.some((n) => !n.read);

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
            <p className="mt-1 text-slate-500">Followers, likes, comments and join requests.</p>
          </div>
          {hasUnread && (
            <button onClick={markAll} className="btn-secondary">Mark all as read</button>
          )}
        </div>

        <div className="card mt-6 divide-y divide-slate-100 overflow-hidden">
          {loading ? (
            <div className="h-40 animate-pulse bg-slate-100" />
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              <Bell className="mx-auto mb-3" size={28} />
              No notifications yet.
            </div>
          ) : (
            items.map((n) => {
              const { icon: Icon, color } = icons[n.type] || icons.like;
              return (
                <button
                  key={n._id}
                  onClick={() => open(n)}
                  className={`flex w-full items-start gap-4 p-4 text-left transition hover:bg-slate-50 ${
                    n.read ? "" : "bg-indigo-50/40"
                  }`}
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">{n.sender?.name}</span>{" "}
                      {n.message}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </AppLayout>
  );
}