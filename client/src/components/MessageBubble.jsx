import { Check, CheckCheck, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const emojis = ["👍", "❤️", "😂", "🎉"];

export default function MessageBubble({ message, onDelete, onRetry, onReact }) {
  const { user } = useAuth();
  const own = String(message.sender?._id || message.sender) === String(user?._id);

  return (
    <div className={`group flex ${own ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] ${own ? "items-end" : "items-start"}`}>
        {message.attachment && (
          <a
            href={`/projects/${message.attachment._id}`}
            className="mb-1 block w-64 max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left"
          >
            {message.attachment.image && (
              <img src={message.attachment.image} alt="" className="h-28 w-full object-cover" />
            )}
            <span className="block p-3">
              <span className="block font-semibold">{message.attachment.name}</span>
              <span className="mt-1 line-clamp-2 block text-xs text-slate-500">
                {message.attachment.description}
              </span>
            </span>
          </a>
        )}
        {message.text && (
          <div className={`rounded-2xl px-3.5 py-2 ${own ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-900"}`}>
            <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
          </div>
        )}
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
          {message.reactions?.map((reaction, index) => (
            <span key={`${reaction.user}-${reaction.emoji}-${index}`} className="rounded-full bg-slate-100 px-1.5 py-0.5">
              {reaction.emoji}
            </span>
          ))}
          <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
          {own && (
            message.failed ? (
              <button className="text-rose-600 underline" onClick={() => onRetry(message)}>Retry</button>
            ) : message.pending ? (
              <span>Sending</span>
            ) : message.readBy?.some((id) => String(id?._id || id) !== String(user?._id)) ? (
              <CheckCheck size={14} className="text-indigo-500" aria-label="Seen" />
            ) : (
              <Check size={14} aria-label="Sent" />
            )
          )}
          {!message.pending && !message.failed && (
            <span className="flex items-center gap-1">
              {emojis.map((emoji) => (
                <button key={emoji} aria-label={`React ${emoji}`} onClick={() => onReact(message._id, emoji)}>
                  {emoji}
                </button>
              ))}
              {own && (
                <button aria-label="Delete message" onClick={() => onDelete(message._id)}>
                  <Trash2 size={13} />
                </button>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
