import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import AppLayout from "../components/AppLayout.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import ConversationList from "../components/ConversationList.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import api from "../services/api.js";

export default function Messages() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const selected = conversations.find((item) => item._id === conversationId);

  const refreshConversations = useCallback(async () => {
    try {
      const response = await api.get("/chat/conversations");
      setConversations(response.data.conversations);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load conversations");
    } finally {
      setLoading(false);
    }
  }, []);

  const clearUnread = useCallback((id) => {
    setConversations((current) =>
      current.map((item) => item._id === id ? { ...item, unreadCount: 0 } : item)
    );
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    if (!socket) return undefined;
    const onMessage = () => refreshConversations();
    const onRead = () => refreshConversations();
    socket.on("message:new", onMessage);
    socket.on("message:read", onRead);
    return () => {
      socket.off("message:new", onMessage);
      socket.off("message:read", onRead);
    };
  }, [socket, refreshConversations]);

  useEffect(() => {
    if (conversationId && !loading && !selected) {
      toast.error("Conversation not found");
      navigate("/messages", { replace: true });
    }
  }, [conversationId, loading, selected, navigate]);

  return (
    <AppLayout>
      <div className="card flex h-[calc(100dvh-7rem)] min-h-[28rem] overflow-hidden">
        <ConversationList
          conversations={conversations}
          selectedId={conversationId}
          loading={loading}
          error={error}
        />
        {selected ? (
          <ChatWindow
            key={selected._id}
            conversation={selected}
            onBack={() => navigate("/messages")}
            onRead={clearUnread}
          />
        ) : (
          <div className="hidden flex-1 items-center justify-center text-sm text-slate-500 lg:flex">
            Choose a conversation to start messaging.
          </div>
        )}
      </div>
    </AppLayout>
  );
}
