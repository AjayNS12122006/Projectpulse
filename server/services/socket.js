import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Project from "../models/Project.js";

let io;
const userSockets = new Map();

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Not authorized"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id");
      if (!user) return next(new Error("Not authorized"));
      socket.data.userId = String(user._id);
      next();
    } catch {
      next(new Error("Not authorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    const sockets = userSockets.get(userId) || new Set();
    const wasOffline = sockets.size === 0;
    sockets.add(socket.id);
    userSockets.set(userId, sockets);
    socket.join(`user:${userId}`);
    for (const onlineUserId of userSockets.keys()) {
      if (onlineUserId !== userId) socket.emit("presence", { userId: onlineUserId, status: "online" });
    }
    if (wasOffline) socket.broadcast.emit("presence", { userId, status: "online" });

    socket.on("chat:join", async (conversationId) => {
      if (typeof conversationId !== "string") return;
      const conversation = await Conversation.findById(conversationId).select("participants type project");
      if (conversation?.participants.some((id) => String(id) === userId)) {
        const project = conversation.type === "project"
          ? await Project.findById(conversation.project).select("owner teamMembers")
          : null;
        const authorized =
          conversation.type !== "project" ||
          (project &&
            (String(project.owner) === userId ||
              project.teamMembers.some((memberId) => String(memberId) === userId)));
        if (authorized && await directAccessAllowed(conversation, userId)) {
          socket.join(`conversation:${conversationId}`);
        }
      }
    });
    socket.on("chat:leave", (conversationId) => socket.leave(`conversation:${conversationId}`));

    socket.on("typing:start", (conversationId) => emitTyping(socket, conversationId, "typing:start"));
    socket.on("typing:stop", (conversationId) => emitTyping(socket, conversationId, "typing:stop"));

    socket.on("disconnect", () => {
      const active = userSockets.get(userId);
      active?.delete(socket.id);
      if (active?.size === 0) {
        userSockets.delete(userId);
        socket.broadcast.emit("presence", { userId, status: "offline" });
      }
    });
  });

  return io;
};

const emitTyping = async (socket, conversationId, event) => {
  if (typeof conversationId !== "string") return;
  const conversation = await Conversation.findById(conversationId).select("participants type project");
  if (!conversation?.participants.some((id) => String(id) === socket.data.userId)) return;
  if (conversation.type === "project") {
    const project = await Project.findById(conversation.project).select("owner teamMembers");
    const authorized =
      project &&
      (String(project.owner) === socket.data.userId ||
        project.teamMembers.some((memberId) => String(memberId) === socket.data.userId));
    if (!authorized) return;
  }
  if (!(await directAccessAllowed(conversation, socket.data.userId))) return;
  socket.to(`conversation:${conversationId}`).emit(event, {
    conversationId,
    userId: socket.data.userId,
  });
};

const directAccessAllowed = async (conversation, userId) => {
  if (conversation.type !== "direct") return true;
  const otherId = conversation.participants.find((id) => String(id) !== userId);
  const [requester, other] = await Promise.all([
    User.findById(userId).select("following"),
    User.findById(otherId).select("following"),
  ]);
  return Boolean(
    requester?.following.some((id) => String(id) === String(otherId)) ||
      other?.following.some((id) => String(id) === userId)
  );
};

export const getIo = () => io;
export const isUserOnline = (userId) => (userSockets.get(String(userId))?.size || 0) > 0;
