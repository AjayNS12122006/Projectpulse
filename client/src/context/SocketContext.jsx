import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext({ socket: null, onlineUsers: [] });

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("pp_token");
    if (!user || !token) {
      setSocket(null);
      setOnlineUsers([]);
      return undefined;
    }

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
      undefined;
    const connection = io(socketUrl, {
      auth: { token },
      reconnection: true,
    });
    const onPresence = ({ userId, status }) => {
      setOnlineUsers((current) => {
        if (status === "online") return current.includes(userId) ? current : [...current, userId];
        return current.filter((id) => id !== userId);
      });
    };
    connection.on("presence", onPresence);
    setSocket(connection);

    return () => {
      connection.off("presence", onPresence);
      connection.disconnect();
      setSocket(null);
    };
  }, [user?._id]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
