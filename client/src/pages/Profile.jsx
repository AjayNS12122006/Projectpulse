import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  MapPin, GraduationCap, Code2, Link2, Globe, UserPlus, UserCheck, Pencil, MessageSquare,
} from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import api, { reportApiError } from "../services/api.js";
import { withProtocol } from "../utils/helpers.js";

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    const controller = new AbortController();
    api
      .get(`/users/${username}`, { signal: controller.signal })
      .then(async (res) => {
        if (controller.signal.aborted) return;
        setProfile(res.data.user);
        const p = await api.get("/projects", {
          params: { owner: res.data.user._id, limit: 30 },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setProjects(p.data.projects);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err.response?.status === 404) setNotFound(true);
        else reportApiError(err, "Could not load profile");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [username]);

  const toggleFollow = async () => {
    setBusy(true);
    try {
      const res = profile.isFollowing
        ? await api.delete(`/users/${profile._id}/follow`)
        : await api.post(`/users/${profile._id}/follow`);
      setProfile((p) => ({
        ...p,
        isFollowing: res.data.isFollowing,
        followersCount: res.data.followersCount,
      }));
    } catch (err) {
      reportApiError(err, "Could not update follow");
    } finally {
      setBusy(false);
    }
  };

  const openMessage = async () => {
    try {
      const response = await api.post("/chat/conversations/direct", { userId: profile._id });
      navigate(`/messages/${response.data.conversation._id}`);
    } catch (error) {
      reportApiError(error, "Could not start conversation");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="card h-64 animate-pulse bg-slate-100" />
      </AppLayout>
    );
  }

  if (notFound || !profile) {
    return (
      <AppLayout>
        <div className="card p-10 text-center">
          <h1 className="text-lg font-semibold">User not found</h1>
          <Link to="/home" className="btn-primary mt-5">Back to feed</Link>
        </div>
      </AppLayout>
    );
  }

  const links = [
    { href: profile.github, label: "GitHub", icon: Code2 },
    { href: profile.linkedin, label: "LinkedIn", icon: Link2 },
    { href: profile.portfolio, label: "Portfolio", icon: Globe },
  ].filter((l) => l.href);

  return (
    <AppLayout>
      <div className="card overflow-hidden">
        <div className="h-32 bg-gradient-to-br from-indigo-600 to-violet-600" />
        <div className="px-6 pb-6 md:px-8">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.name}
                className="h-24 w-24 rounded-full border-4 border-white object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-indigo-600 text-3xl font-bold text-white">
                {profile.name?.[0]?.toUpperCase()}
              </div>
            )}

            {profile.isMe ? (
              <Link to="/profile/edit" className="btn-secondary">
                <Pencil size={16} /> Edit profile
              </Link>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button onClick={openMessage} className="btn-secondary">
                  <MessageSquare size={17} /> Message
                </button>
                  <button
                    onClick={toggleFollow}
                    disabled={busy}
                    className={profile.isFollowing ? "btn-secondary" : "btn-primary"}
                  >
                    {profile.isFollowing ? <UserCheck size={17} /> : <UserPlus size={17} />}
                    {profile.isFollowing ? "Following" : "Follow"}
                  </button>
              </div>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight">{profile.name}</h1>
          <p className="text-sm text-slate-500">@{profile.username}</p>

          {profile.bio && <p className="mt-3 max-w-2xl text-slate-600">{profile.bio}</p>}

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            {profile.college && (
              <span className="flex items-center gap-1.5"><GraduationCap size={16} /> {profile.college}</span>
            )}
            {profile.location && (
              <span className="flex items-center gap-1.5"><MapPin size={16} /> {profile.location}</span>
            )}
          </div>

          <div className="mt-5 flex gap-8 text-sm">
            <span><b className="text-lg">{profile.projectsCount}</b> <span className="text-slate-500">projects</span></span>
            <span><b className="text-lg">{profile.followersCount}</b> <span className="text-slate-500">followers</span></span>
            <span><b className="text-lg">{profile.followingCount}</b> <span className="text-slate-500">following</span></span>
          </div>

          {profile.skills?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                  {s}
                </span>
              ))}
            </div>
          )}

          {links.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3">
              {links.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={withProtocol(href)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary !px-4 !py-2"
                >
                  <Icon size={16} /> {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <h2 className="mb-4 mt-8 text-lg font-semibold">Projects</h2>
      {projects.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-slate-500">
            {profile.isMe ? "You haven't published a project yet." : "No projects yet."}
          </p>
          {profile.isMe && <Link to="/create" className="btn-primary mt-5">Create a project</Link>}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => <ProjectCard key={p._id} project={p} />)}
        </div>
      )}
    </AppLayout>
  );
}