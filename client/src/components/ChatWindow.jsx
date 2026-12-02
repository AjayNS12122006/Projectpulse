import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import api, { reportApiError } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import Avatar from "./Avatar.jsx";
import MessageBubble from "./MessageBubble.jsx";
import MessageInput from "./MessageInput.jsx";
import TypingDots from "./TypingDots.jsx";

const sameId = (a, b) => String(a?._id || a) === String(b?._id || b);
const dayKey = (date) => new Date(date).toLocaleDateString();

export default function ChatWindow({ conversation, onBack, onRead }) {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [typing, setTyping] = useState(false);
  const [socketConnected, setSocketConnected] = useState(Boolean(socket?.connected));
  const scroller = useRef(null);
  const typingTimer = useRef(null);
  const refreshErrorShown = useRef(false);
  const other = conversation.type === "direct"
    ? conversation.participants.find((person) => !sameId(person, user?._id))
    : null;
  const online = other && onlineUsers.includes(String(other._id));

  const loadMessages = useCallback(async (signal) => {
    setLoading(true);
    try {
      const response = await api.get(`/chat/conversations/${conversation._id}/messages`, { signal });
      if (signal?.aborted) return;
      setMessages(response.data.messages);
      setHasMore(response.data.hasMore);
      await api.put(`/chat/conversations/${conversation._id}/read`, null, { signal });
      if (!signal?.aborted) onRead(conversation._id);
    } catch (error) {
      if (!signal?.aborted) reportApiError(error, "Could not load messages");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [conversation._id, onRead]);

  useEffect(() => {
    setMessages([]);
    const controller = new AbortController();
    loadMessages(controller.signal);
    return () => controller.abort();
  }, [loadMessages]);

  useEffect(() => {
    if (!socket) {
      setSocketConnected(false);
      return undefined;
    }
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => {
      clearTimeout(typingTimer.current);
      setTyping(false);
      setSocketConnected(false);
    };
    setSocketConnected(socket.connected);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [socket]);

  useEffect(() => {
    if (socketConnected) return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const response = await api.get(`/chat/conversations/${conversation._id}/messages`);
        if (!active) return;
        setMessages((current) => {
          const serverMessages = response.data.messages;
          const serverIds = new Set(serverMessages.map((message) => String(message._id)));
          const oldestReturned = serverMessages[0]?.createdAt;
          const older = response.data.hasMore && oldestReturned
            ? current.filter((message) =>
              !message.pending &&
              !message.failed &&
              new Date(message.createdAt) < new Date(oldestReturned)
            )
            : [];
          const pending = current.filter(
            (message) => (message.pending || message.failed) && !serverIds.has(String(message._id))
          );
          return [...older, ...serverMessages, ...pending];
        });
        setHasMore(response.data.hasMore);
        await api.put(`/chat/conversations/${conversation._id}/read`);
        if (active) {
          refreshErrorShown.current = false;
          onRead(conversation._id);
        }
      } catch (error) {
        if (active && !refreshErrorShown.current) {
          refreshErrorShown.current = true;
          reportApiError(error, "Could not refresh messages");
        }
      }
    };
    const timer = setInterval(refresh, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [socketConnected, conversation._id, onRead]);

  useEffect(() => {
    if (!socket) return undefined;
    const join = () => socket.emit("chat:join", conversation._id);
    join();
    socket.on("connect", join);
    return () => {
      socket.off("connect", join);
      socket.emit("chat:leave", conversation._id);
      clearTimeout(typingTimer.current);
    };
  }, [socket, conversation._id]);

  useEffect(() => {
    if (!socket) return undefined;
    const onNew = ({ conversationId, message }) => {
      if (conversationId !== conversation._id) return;
      setMessages((current) => {
        if (current.some((item) => sameId(item._id, message._id))) return current;
        const pendingIndex = current.findIndex((item) =>
          item.pending &&
          sameId(item.sender?._id, message.sender?._id) &&
          item.text === message.text
        );
        if (pendingIndex < 0) return [...current, message];
        const next = [...current];
        next[pendingIndex] = message;
        return next;
      });
      if (!sameId(message.sender?._id, user?._id)) {
        api.put(`/chat/conversations/${conversation._id}/read`)
          .then(() => onRead(conversation._id))
          .catch((error) => reportApiError(error, "Could not mark messages as read"));
      }
    };
    const onReadEvent = ({ conversationId, userId }) => {
      if (conversationId !== conversation._id) return;
      setMessages((current) => current.map((item) =>
        sameId(item.sender?._id, userId) ? item : { ...item, readBy: [...(item.readBy || []), userId] }
      ));
    };
    const onReaction = ({ conversationId, message }) => {
      if (conversationId === conversation._id) {
        setMessages((current) => current.map((item) => sameId(item._id, message._id) ? message : item));
      }
    };
    const onDeleted = ({ conversationId, messageId }) => {
      if (conversationId === conversation._id) {
        setMessages((current) => current.filter((item) => !sameId(item._id, messageId)));
      }
    };
    const onTypingStart = ({ conversationId, userId }) => {
      if (conversationId === conversation._id && !sameId(userId, user?._id)) setTyping(true);
    };
    const onTypingStop = ({ conversationId }) => {
      if (conversationId === conversation._id) setTyping(false);
    };
    socket.on("message:new", onNew);
    socket.on("message:read", onReadEvent);
    socket.on("message:reaction", onReaction);
    socket.on("message:deleted", onDeleted);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);
    return () => {
      socket.off("message:new", onNew);
      socket.off("message:read", onReadEvent);
      socket.off("message:reaction", onReaction);
      socket.off("message:deleted", onDeleted);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
    };
  }, [socket, conversation._id, user?._id, onRead]);

  useEffect(() => {
    if (scroller.current && !loading) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages.length, loading]);

  const send = async (text, existing = null) => {
    const tempId = existing?.tempId || `pending-${Date.now()}-${Math.random()}`;
    const pending = existing || {
      _id: tempId,
      tempId,
      sender: user,
      text,
      createdAt: new Date().toISOString(),
      readBy: [user?._id],
      pending: true,
    };
    if (!existing) setMessages((current) => [...current, pending]);
    else setMessages((current) => current.map((item) => item.tempId === tempId ? { ...item, pending: true, failed: false } : item));
    try {
      const response = await api.post(`/chat/conversations/${conversation._id}/messages`, { text });
      setMessages((current) => {
        const next = current.filter((item) => item.tempId !== tempId && !sameId(item._id, response.data.message._id));
        return [...next, response.data.message];
      });
    } catch (error) {
      setMessages((current) => current.map((item) => item.tempId === tempId ? { ...item, pending: false, failed: true } : item));
      reportApiError(error, "Message failed to send");
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      await api.delete(`/chat/messages/${messageId}`);
      setMessages((current) => current.filter((item) => !sameId(item._id, messageId)));
    } catch (error) {
      reportApiError(error, "Could not delete message");
    }
  };

  const react = async (messageId, emoji) => {
    try {
      const response = await api.post(`/chat/messages/${messageId}/react`, { emoji });
      setMessages((current) => current.map((item) =>
        sameId(item._id, messageId) ? response.data.message : item
      ));
    } catch (error) {
      reportApiError(error, "Could not react to message");
    }
  };

  const loadOlder = async () => {
    const firstMessage = messages[0];
    if (!firstMessage) return;
    const oldHeight = scroller.current?.scrollHeight || 0;
    try {
      const response = await api.get(`/chat/conversations/${conversation._id}/messages`, {
        params: { before: firstMessage.createdAt },
      });
      setMessages((current) => [...response.data.messages, ...current]);
      setHasMore(response.data.hasMore);
      requestAnimationFrame(() => {
        if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight - oldHeight;
      });
    } catch (error) {
      reportApiError(error, "Could not load older messages");
    }
  };

  const sendTyping = () => {
    if (!socket || !socketConnected) return;
    socket.emit("typing:start", conversation._id);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("typing:stop", conversation._id), 1200);
  };

  const groupedMessages = useMemo(() => {
    const groups = [];
    messages.forEach((message) => {
      const key = dayKey(message.createdAt);
      const last = groups[groups.length - 1];
      if (!last || last.key !== key) groups.push({ key, messages: [message] });
      else last.messages.push(message);
    });
    return groups;
  }, [messages]);

  return (
    <section className={`flex min-h-[70dvh] min-w-0 flex-1 flex-col ${conversation ? "flex" : "hidden"} lg:flex`}>
      <header className="flex items-center gap-3 border-b border-slate-200 p-3">
        <button onClick={onBack} aria-label="Back to conversations" className="rounded-lg p-2 hover:bg-slate-100 lg:hidden">
          <ArrowLeft size={19} />
        </button>
        <Avatar user={other || { name: conversation.project?.name, profileImage: conversation.project?.image }} size="h-9 w-9" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{conversation.type === "project" ? `${conversation.project?.name || "Project"} room` : other?.name}</p>
          <p className="text-xs text-slate-500">
            {conversation.type === "project" ? "Project team" : online ? "Online" : `@${other?.username}`}
          </p>
        </div>
        {conversation.project && (
          <Link to={`/projects/${conversation.project._id}`} className="text-xs font-medium text-indigo-600">Project</Link>
        )}
      </header>
      <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto p-4">
        {hasMore && !loading && (
          <button onClick={loadOlder} className="mx-auto block text-xs text-indigo-600">Load older messages</button>
        )}
        {loading ? (
          <p className="pt-8 text-center text-sm text-slate-500">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="pt-8 text-center text-sm text-slate-500">No messages yet. Say hello!</p>
        ) : groupedMessages.map((group) => (
          <div key={group.key} className="space-y-3">
            <p className="text-center text-xs text-slate-400">{group.key}</p>
            {group.messages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                onDelete={deleteMessage}
                onRetry={(item) => send(item.text, item)}
                onReact={react}
              />
            ))}
          </div>
        ))}
        {typing && <p className="text-xs text-slate-500">Typing <TypingDots /></p>}
      </div>
      <MessageInput onSend={send} onTyping={sendTyping} disabled={loading} />
    </section>
  );
}
