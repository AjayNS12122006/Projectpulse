import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Heart, MessageCircle, Users, Share2, Code2, ExternalLink, Eye, UserPlus, UserCheck, ArrowLeft, Bookmark, BarChart3, MessagesSquare,
} from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import Comment from "../components/Comment.jsx";
import api, { reportApiError } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { timeAgo, statusStyles, gradientFor } from "../utils/helpers.js";
import JoinSection from "../components/JoinSection.jsx";
import ProjectUpdates from "../components/ProjectUpdates.jsx";
import ProjectSuggestions from "../components/ProjectSuggestions.jsx";
import GitHubCard from "../components/GitHubCard.jsx";
import Avatar from "../components/Avatar.jsx";

const Chip = ({ children }) => (
  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
    {children}
  </span>
);

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    Promise.all([
      api.get(`/projects/${id}`, { signal: controller.signal }),
      api.get(`/projects/${id}/comments`, { signal: controller.signal }),
    ])
      .then(([p, c]) => {
        setProject(p.data.project);
        setComments(c.data.comments);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err.response?.status === 404) setNotFound(true);
        else reportApiError(err, "Could not load project");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const toggleLike = async () => {
    try {
      const res = await api.post(`/projects/${id}/like`);
      setProject((p) => ({ ...p, isLiked: res.data.isLiked, likesCount: res.data.likesCount }));
    } catch (err) {
      reportApiError(err, "Could not update like");
    }
  };
    const toggleFollow = async () => {
    try {
      const res = await api.post(`/projects/${id}/follow`);
      setProject((p) => ({
        ...p,
        isFollowing: res.data.isFollowing,
        followersCount: res.data.followersCount,
      }));
    } catch (err) {
      reportApiError(err, "Could not update follow");
    }
  };
    const toggleSave = async () => {
    try {
      const res = await api.post(`/projects/${id}/save`);
      setProject((p) => ({ ...p, isSaved: res.data.isSaved }));
      toast.success(res.data.isSaved ? "Saved" : "Removed from saved");
    } catch (err) {
      reportApiError(err, "Could not save project");
    }
  };

  const share = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied");
  };

  const copyValue = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value || "");
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  const scrollToRunGuide = () => {
    document.getElementById("run-guide")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openTeamChat = async (shareProject = false) => {
    try {
      const response = await api.get(`/chat/conversations/project/${id}`);
      const conversationId = response.data.conversation._id;
      if (shareProject) {
        await api.post(`/chat/conversations/${conversationId}/messages`, { attachment: project._id });
        toast.success("Project shared to team chat");
      }
      navigate(`/messages/${conversationId}`);
    } catch (error) {
      reportApiError(error, "Could not open team chat");
    }
  };

  const addComment = async (content, parentComment = null) => {
    try {
      const res = await api.post(`/projects/${id}/comments`, { content, parentComment });
      setComments((prev) => [...prev, res.data.comment]);
      setProject((p) => ({ ...p, commentsCount: p.commentsCount + 1 }));
      return true;
    } catch (err) {
      reportApiError(err, "Could not post comment");
      return false;
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    const ok = await addComment(text.trim());
    setPosting(false);
    if (ok) setText("");
  };

  const deleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/comments/${commentId}`);
      setComments((prev) =>
        prev.filter((c) => c._id !== commentId && c.parentComment !== commentId)
      );
      setProject((p) => ({ ...p, commentsCount: p.commentsCount - res.data.removed }));
      toast.success("Comment deleted");
    } catch (err) {
      reportApiError(err, "Could not delete comment");
    }
  };

  const likeComment = async (commentId) => {
    try {
      const res = await api.post(`/comments/${commentId}/like`);
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId ? { ...c, isLiked: res.data.isLiked, likesCount: res.data.likesCount } : c
        )
      );
    } catch (err) {
      reportApiError(err, "Could not like comment");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="card h-96 animate-pulse bg-slate-100" />
      </AppLayout>
    );
  }

  if (notFound || !project) {
    return (
      <AppLayout>
        <div className="card p-10 text-center">
          <h1 className="text-lg font-semibold">Project not found</h1>
          <Link to="/home" className="btn-primary mt-5">Back to feed</Link>
        </div>
      </AppLayout>
    );
  }

  const topLevel = comments.filter((c) => !c.parentComment);
  const repliesOf = (cid) => comments.filter((c) => c.parentComment === cid);
  const isProjectMember =
    String(project.owner?._id) === String(user?._id) ||
    project.teamMembers?.some((member) => String(member?._id || member) === String(user?._id));

  return (
    <AppLayout>
      <Link to="/home" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft size={16} /> Back to feed
      </Link>

      <div className="card overflow-hidden">
        {project.image ? (
          <img src={project.image} alt={project.name} className="h-72 w-full object-cover" />
        ) : (
          <div className={`flex h-72 items-center justify-center bg-gradient-to-br ${gradientFor(project.name)}`}>
            <span className="text-8xl font-bold text-white/80">{project.name?.[0]?.toUpperCase()}</span>
          </div>
        )}

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[project.status]}`}>
                  {project.status}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                by{" "}
                {project.owner?.username ? (
                  <Link to={`/u/${project.owner.username}`} className="font-semibold text-slate-700 hover:text-indigo-600">
                    {project.owner.name}
                  </Link>
                ) : (
                  project.owner?.name || "Unknown user"
                )}
                {project.owner?.username && ` (@${project.owner.username})`} · {timeAgo(project.createdAt)} · {project.category}
              </p>
            </div>

                      <div className="flex gap-2">
                                      {project.owner?._id === user?._id && (
                <Link to={`/projects/${id}/dashboard`} className="btn-secondary">
                  <BarChart3 size={17} /> Analytics
                </Link>
                
              )}
              {project.owner?._id !== user?._id && (
                <button
                  onClick={toggleFollow}
                  className={project.isFollowing ? "btn-secondary" : "btn-primary"}
                >
                  {project.isFollowing ? <UserCheck size={17} /> : <UserPlus size={17} />}
                  {project.isFollowing ? "Following" : "Follow"}
                </button>
              )}
              <button
                onClick={toggleLike}
                className={`btn-secondary ${project.isLiked ? "!border-rose-200 !bg-rose-50 !text-rose-600" : ""}`}
              >
                <Heart size={17} fill={project.isLiked ? "currentColor" : "none"} />
                {project.likesCount}
              </button>
                            <button
                onClick={toggleSave}
                className={`btn-secondary ${project.isSaved ? "!border-indigo-200 !bg-indigo-50 !text-indigo-700" : ""}`}
              >
                <Bookmark size={17} fill={project.isSaved ? "currentColor" : "none"} />
                {project.isSaved ? "Saved" : "Save"}
              </button>
                            <button onClick={scrollToRunGuide} className="btn-secondary">
                              <Code2 size={17} /> Run locally
              </button>
                            <button onClick={share} className="btn-secondary">
                              <Share2 size={17} /> Share
                            </button>
              {isProjectMember && (
                <>
                  <button onClick={() => openTeamChat()} className="btn-secondary">
                    <MessagesSquare size={17} /> Open team chat
                  </button>
                  <button onClick={() => openTeamChat(true)} className="btn-secondary">
                    <MessageCircle size={17} /> Share to chat
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><MessageCircle size={16} /> {project.commentsCount} comments</span>
            <span className="flex items-center gap-1.5"><Users size={16} /> {project.followersCount} followers</span>
            <span className="flex items-center gap-1.5"><Eye size={16} /> {project.views} views</span>
          </div>

          {(project.githubUrl || project.demoUrl) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                  <Code2 size={17} /> GitHub
                </a>
              )}
              {project.demoUrl && (
                <a href={project.demoUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                  <ExternalLink size={17} /> Live demo
                </a>
              )}
            </div>
          )}
                    {project.githubUrl && <GitHubCard projectId={project._id} />}

          <hr className="my-6 border-slate-100" />

          <h2 className="text-lg font-semibold">About</h2>
          <p className="mt-2 text-slate-600">{project.description}</p>
          {project.details && (
            <p className="mt-3 whitespace-pre-wrap text-slate-600">{project.details}</p>
          )}

          {project.runGuide && Object.values(project.runGuide).some((value) => {
            if (Array.isArray(value)) return value.length > 0;
            return typeof value === "string" && value.trim();
          }) && (
            <div id="run-guide" className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-indigo-900">Run locally</h2>
                <button type="button" onClick={() => copyValue(project.runGuide.cloneCommand || "", "Clone command")} className="btn-secondary px-3 py-1.5 text-xs">
                  Copy clone command
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-600">Never run, build, or execute uploaded code on the server. Use this guide to run it locally on your machine.</p>

              <ol className="mt-4 space-y-3 text-sm text-slate-700">
                {project.runGuide.prerequisites?.length > 0 && (
                  <li>
                    <span className="font-semibold">1.</span> Install prerequisites: {project.runGuide.prerequisites.join(", ")}
                  </li>
                )}
                {project.runGuide.cloneCommand && (
                  <li>
                    <span className="font-semibold">{project.runGuide.prerequisites?.length ? "2" : "1"}.</span>
                    <div className="mt-1 flex items-center gap-2">
                      <code className="flex-1 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-100">{project.runGuide.cloneCommand}</code>
                      <button type="button" onClick={() => copyValue(project.runGuide.cloneCommand, "Clone command")} className="btn-secondary px-2 py-1.5 text-xs">Copy</button>
                    </div>
                  </li>
                )}
                {project.runGuide.installCommand && (
                  <li>
                    <span className="font-semibold">{project.runGuide.prerequisites?.length || project.runGuide.cloneCommand ? (project.runGuide.cloneCommand ? "3" : "2") : "1"}.</span>
                    <div className="mt-1 flex items-center gap-2">
                      <code className="flex-1 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-100">{project.runGuide.installCommand}</code>
                      <button type="button" onClick={() => copyValue(project.runGuide.installCommand, "Install command")} className="btn-secondary px-2 py-1.5 text-xs">Copy</button>
                    </div>
                  </li>
                )}
                {project.runGuide.envExample && (
                  <li>
                    <span className="font-semibold">Environment</span>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-6 text-slate-100">{project.runGuide.envExample}</pre>
                  </li>
                )}
                {project.runGuide.runCommand && (
                  <li>
                    <span className="font-semibold">Run</span>
                    <div className="mt-1 flex items-center gap-2">
                      <code className="flex-1 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-100">{project.runGuide.runCommand}</code>
                      <button type="button" onClick={() => copyValue(project.runGuide.runCommand, "Run command")} className="btn-secondary px-2 py-1.5 text-xs">Copy</button>
                    </div>
                  </li>
                )}
                {project.runGuide.openUrl && (
                  <li>
                    <span className="font-semibold">Open</span>
                    <div className="mt-1 flex items-center gap-2">
                      <code className="flex-1 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-100">{project.runGuide.openUrl}</code>
                      <button type="button" onClick={() => copyValue(project.runGuide.openUrl, "Open URL")} className="btn-secondary px-2 py-1.5 text-xs">Copy</button>
                    </div>
                  </li>
                )}
              </ol>

              {project.runGuide.notes && <p className="mt-4 text-xs text-slate-600">{project.runGuide.notes}</p>}
              <p className="mt-3 text-xs font-medium text-amber-700">Never commit real secrets.</p>
            </div>
          )}

          {project.technologies?.length > 0 && (
            <>
              <h2 className="mt-6 text-lg font-semibold">Technologies</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {project.technologies.map((t) => <Chip key={t}>{t}</Chip>)}
              </div>
            </>
          )}

          {project.lookingForMembers && (
            <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
              <p className="flex items-center gap-2 font-semibold text-indigo-800">
                <UserPlus size={18} /> Looking for teammates (team size {project.teamSize})
              </p>
              {project.requiredSkills?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.requiredSkills.map((s) => <Chip key={s}>{s}</Chip>)}
                </div>
              )}
                            <JoinSection
                project={project}
                user={user}
                onMemberAdded={(m) =>
                  setProject((p) => ({ ...p, teamMembers: [...p.teamMembers, m] }))
                }
              />
            </div>
          )}

          <h2 className="mt-6 text-lg font-semibold">Team</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {project.teamMembers?.filter((m) => m?.username).map((m) => (
              <Link
                key={m._id}
                to={`/u/${m.username}`}
                className="flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-1 pr-4 ring-1 ring-slate-200 hover:bg-slate-100"
              >
                <Avatar user={m} size="h-8 w-8" text="text-xs" />
                <span className="text-sm font-medium">{m.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
            <ProjectUpdates project={project} user={user} />
             <ProjectSuggestions project={project} user={user} />

      {/* Discussion */}
      <section className="card mt-6 p-6 md:p-8">
        <h2 className="text-lg font-semibold">Discussion ({project.commentsCount})</h2>

        <form onSubmit={submitComment} className="mt-4 flex gap-3">
          <Avatar user={user} size="h-9 w-9" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share feedback or ask a question..."
            maxLength={1000}
            className="input"
          />
          <button disabled={posting || !text.trim()} className="btn-primary">
            Post
          </button>
        </form>

        <div className="mt-6 space-y-6">
          {topLevel.length === 0 ? (
            <p className="text-sm text-slate-500">No comments yet. Start the conversation.</p>
          ) : (
            topLevel.map((c) => (
              <Comment
                key={c._id}
                comment={c}
                replies={repliesOf(c._id)}
                currentUser={user}
                onReply={addComment}
                onDelete={deleteComment}
                onLike={likeComment}
              />
            ))
          )}
        </div>
      </section>
    </AppLayout>
  );
}