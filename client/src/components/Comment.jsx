import { useState } from "react";
import { Heart, Trash2, CornerDownRight } from "lucide-react";
import { timeAgo } from "../utils/helpers.js";

function Row({ comment, currentUser, onLike, onDelete, onReplyClick, canReply }) {
  const mine = currentUser?._id === comment.user?._id;

  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
        {comment.user?.name?.[0]?.toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-semibold">{comment.user?.name}</span>{" "}
          <span className="text-xs text-slate-500">
            @{comment.user?.username} · {timeAgo(comment.createdAt)}
          </span>
        </p>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-700">
          {comment.content}
        </p>
        <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
          <button
            onClick={() => onLike(comment._id)}
            className={`flex items-center gap-1 hover:text-rose-600 ${comment.isLiked ? "text-rose-600" : ""}`}
          >
            <Heart size={14} fill={comment.isLiked ? "currentColor" : "none"} />
            {comment.likesCount}
          </button>
          {canReply && (
            <button onClick={onReplyClick} className="hover:text-indigo-600">
              Reply
            </button>
          )}
          {mine && (
            <button
              onClick={() => onDelete(comment._id)}
              className="flex items-center gap-1 hover:text-rose-600"
            >
              <Trash2 size={13} /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Comment({ comment, replies, currentUser, onReply, onDelete, onLike }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const submitReply = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
   const ok = await onReply(text.trim(), comment._id);
    setSending(false);
    if (ok) {
      setText("");
      setReplying(false);
    }
  };

  return (
    <div className="space-y-3">
      <Row
        comment={comment}
        currentUser={currentUser}
        onLike={onLike}
        onDelete={onDelete}
        onReplyClick={() => setReplying(!replying)}
        canReply
      />

      {(replies.length > 0 || replying) && (
        <div className="ml-12 space-y-3 border-l-2 border-slate-100 pl-4">
          {replies.map((r) => (
            <Row
              key={r._id}
              comment={r}
              currentUser={currentUser}
              onLike={onLike}
              onDelete={onDelete}
              canReply={false}
            />
          ))}

          {replying && (
            <form onSubmit={submitReply} className="flex items-center gap-2">
              <CornerDownRight size={16} className="shrink-0 text-slate-400" />
              <input
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Reply to ${comment.user?.name}...`}
                maxLength={1000}
                className="input !py-2"
              />
              <button disabled={sending} className="btn-primary !px-4 !py-2">
                Reply
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}