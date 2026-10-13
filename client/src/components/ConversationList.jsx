import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { timeAgo } from "../utils/helpers.js";
import Avatar from "./Avatar.jsx";

export default function ConversationList({ conversations, selectedId, loading, error }) {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();

  return (
    <aside className={`w-full shrink-0 border-r border-slate-200 lg:w-80 ${selectedId ? "hidden lg:block" : "block"}`}>
      <div className="border-b border-slate-200 p-4">
        <h1 className="text-xl font-bold">Messages</h1>
      </div>
      <div className="overflow-y-auto">
        {loading ? (
          <div className="p-5 text-sm text-slate-500">Loading conversations...</div>
        ) : error ? (
          <div className="p-5 text-sm text-rose-600">{error}</div>
        ) : conversations.length === 0 ? (
          <div className="p-5 text-sm text-slate-500">No conversations yet. Visit a profile or project team to start chatting.</div>
        ) : (
          conversations.map((conversation) => {
            const other = conversation.type === "direct"
              ? conversation.participants.find((person) => String(person._id) !== String(user?._id))
              : null;
            const title = conversation.type === "project"
              ? `${conversation.project?.name || "Project"} room`
              : other?.name || "Conversation";
            const isOnline = other && onlineUsers.includes(String(other._id));
            return (
              <Link
                key={conversation._id}
                to={`/messages/${conversation._id}`}
                className={`flex items-center gap-3 border-b border-slate-100 p-4 hover:bg-slate-50 ${selectedId === conversation._id ? "bg-indigo-50" : ""}`}
              >
                <div className="relative shrink-0">
                  <Avatar user={other || { name: conversation.project?.name, profileImage: conversation.project?.image }} />
                  {isOnline && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />}
                </div>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{title}</span>
                    {conversation.lastMessageAt && (
                      <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(conversation.lastMessageAt)}</span>
                    )}
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-slate-500">{conversation.lastMessage || "Start a conversation"}</span>
                    {conversation.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold text-white">
                        {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            );
          })
        )}
      </div>
    </aside>
  );
}
