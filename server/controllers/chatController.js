import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { getIo, isUserOnline } from "../services/socket.js";
import { notify } from "../utils/notify.js";

const USER_FIELDS = "name username profileImage";
const MESSAGE_LIMIT = 50;
const CHAT_ACCESS_ERROR = "Follow each other or one of you must follow the other to chat";
const validId = (id) => mongoose.isValidObjectId(id);
const isParticipant = (conversation, userId) =>
  conversation.participants.some((id) => String(id) === String(userId));

const populateConversation = (query) =>
  query.populate("participants", USER_FIELDS).populate("project", "name image");

const publicConversation = (conversation, userId) => {
  const result = conversation.toObject();
  result.unreadCount = conversation.unreadCounts?.get(String(userId)) || 0;
  delete result.unreadCounts;
  return result;
};

export const listConversations = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 30, 50);
    const filter = { participants: req.user._id };
    const conversations = await populateConversation(
      Conversation.find(filter)
        .sort({ lastMessageAt: -1, updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
    );
    const projectIds = conversations
      .filter((item) => item.type === "project" && item.project?._id)
      .map((item) => item.project._id);
    const projectMemberships = await Project.find({
      _id: { $in: projectIds },
      $or: [{ owner: req.user._id }, { teamMembers: req.user._id }],
    }).select("_id");
    const visibleProjectIds = new Set(projectMemberships.map((project) => String(project._id)));
    const visible = conversations.filter(
      (item) => item.type !== "project" || visibleProjectIds.has(String(item.project?._id))
    );
    const total = await Conversation.countDocuments(filter);
    res.json({
      conversations: visible
        .filter(Boolean)
        .map((item) => publicConversation(item, req.user._id)),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const createDirectConversation = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!validId(userId)) return res.status(400).json({ message: "Invalid user" });
    if (String(req.user._id) === String(userId)) {
      return res.status(400).json({ message: "You cannot message yourself" });
    }

    const target = await User.findById(userId).select("_id followers following");
    if (!target) return res.status(404).json({ message: "User not found" });
    if (
      !req.user.following.some((id) => String(id) === String(userId)) &&
      !target.following.some((id) => String(id) === String(req.user._id))
    ) {
      return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    }

    const ids = [String(req.user._id), String(userId)].sort();
    const directKey = ids.join(":");
    let conversation = await Conversation.findOne({ type: "direct", directKey });
    if (!conversation) {
      try {
        conversation = await Conversation.create({
          type: "direct",
          participants: ids,
          directKey,
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
        conversation = await Conversation.findOne({ type: "direct", directKey });
      }
    }

    res.status(200).json({
      conversation: publicConversation(
        await populateConversation(Conversation.findById(conversation._id)),
        req.user._id
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectConversation = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    if (!validId(projectId)) return res.status(404).json({ message: "Project not found" });
    const project = await Project.findById(projectId).select("owner teamMembers name image");
    if (!project) return res.status(404).json({ message: "Project not found" });
    const members = [...new Set([project.owner, ...project.teamMembers].map(String))];
    if (!members.includes(String(req.user._id))) {
      return res.status(403).json({ message: "Only project team members can open this room" });
    }

    let conversation = await Conversation.findOne({ type: "project", project: project._id });
    if (!conversation) {
      try {
        conversation = await Conversation.create({
          type: "project",
          project: project._id,
          participants: members,
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
        conversation = await Conversation.findOne({ type: "project", project: project._id });
      }
    } else {
      await Conversation.updateOne(
        { _id: conversation._id },
        { $addToSet: { participants: { $each: members } } }
      );
      conversation = await Conversation.findById(conversation._id);
    }

    res.json({
      conversation: publicConversation(
        await populateConversation(Conversation.findById(conversation._id)),
        req.user._id
      ),
    });
  } catch (error) {
    next(error);
  }
};

const getAuthorizedConversation = async (conversationId, userId) => {
  if (!validId(conversationId)) return null;
  const conversation = await Conversation.findById(conversationId);
  if (!conversation || !isParticipant(conversation, userId)) return null;
  if (conversation.type === "direct") {
    const requester = await User.findById(userId).select("following");
    const otherId = conversation.participants.find((id) => String(id) !== String(userId));
    const other = await User.findById(otherId).select("following");
    const followsEitherWay =
      requester?.following.some((id) => String(id) === String(otherId)) ||
      other?.following.some((id) => String(id) === String(userId));
    if (!followsEitherWay) return false;
  } else {
    const project = await Project.findById(conversation.project).select("owner teamMembers");
    const isProjectMember =
      project &&
      (String(project.owner) === String(userId) ||
        project.teamMembers.some((id) => String(id) === String(userId)));
    if (!isProjectMember) return null;
    conversation.participants = [...new Set([project.owner, ...project.teamMembers].map(String))];
    await conversation.save();
  }
  return conversation;
};

export const listMessages = async (req, res, next) => {
  try {
    const conversation = await getAuthorizedConversation(req.params.id, req.user._id);
    if (conversation === false) return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const limit = Math.min(Number(req.query.limit) || 30, MESSAGE_LIMIT);
    const filter = { conversation: conversation._id };
    if (req.query.before) filter.createdAt = { $lt: new Date(req.query.before) };
    const page = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit + 1)
      .populate("sender", USER_FIELDS)
      .populate("attachment", "name description image");
    const hasMore = page.length > limit;
    const messages = page.slice(0, limit).reverse();
    res.json({ messages, hasMore });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const conversation = await getAuthorizedConversation(req.params.id, req.user._id);
    if (conversation === false) return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    const attachmentId = req.body.attachment;
    if (!text && !attachmentId) return res.status(400).json({ message: "Message cannot be empty" });
    if (text.length > 2000) return res.status(400).json({ message: "Message is too long (max 2000)" });
    if (attachmentId && !validId(attachmentId)) {
      return res.status(400).json({ message: "Invalid project attachment" });
    }
    if (attachmentId) {
      const attachedProject = await Project.findById(attachmentId).select("_id");
      if (!attachedProject) return res.status(404).json({ message: "Project not found" });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      text,
      attachment: attachmentId || null,
      readBy: [req.user._id],
    });
    const populated = await Message.findById(message._id)
      .populate("sender", USER_FIELDS)
      .populate("attachment", "name description image");
    await Conversation.updateOne(
      { _id: conversation._id },
      {
        $set: { lastMessage: text || "Shared a project", lastMessageAt: message.createdAt },
      }
    );

    const recipients = conversation.participants.filter(
      (id) => String(id) !== String(req.user._id)
    );
    for (const recipient of recipients) {
      await Conversation.updateOne(
        { _id: conversation._id },
        { $inc: { [`unreadCounts.${recipient}`]: 1 } }
      );
      if (!isUserOnline(recipient)) {
        await notify({
          recipient,
          sender: req.user._id,
          type: "message",
          project: conversation.type === "project" ? conversation.project : null,
          message: `sent you a message${text ? `: ${text.slice(0, 120)}` : ""}`,
        });
      }
    }

    getIo()?.to(`user:${req.user._id}`).emit("message:new", {
      conversationId: String(conversation._id),
      message: populated,
    });
    for (const recipient of recipients) {
      getIo()?.to(`user:${recipient}`).emit("message:new", {
        conversationId: String(conversation._id),
        message: populated,
      });
    }
    res.status(201).json({ message: populated });
  } catch (error) {
    next(error);
  }
};

export const markRead = async (req, res, next) => {
  try {
    const conversation = await getAuthorizedConversation(req.params.id, req.user._id);
    if (conversation === false) return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const now = new Date();
    await Promise.all([
      Conversation.updateOne(
        { _id: conversation._id },
        { $set: { [`unreadCounts.${req.user._id}`]: 0 } }
      ),
      Message.updateMany(
        { conversation: conversation._id, sender: { $ne: req.user._id } },
        { $addToSet: { readBy: req.user._id } }
      ),
    ]);
    const event = {
      conversationId: String(conversation._id),
      userId: String(req.user._id),
      readAt: now,
    };
    for (const participant of conversation.participants) {
      getIo()?.to(`user:${participant}`).emit("message:read", event);
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const reactToMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validId(id)) return res.status(404).json({ message: "Message not found" });
    const message = await Message.findById(id);
    if (!message) return res.status(404).json({ message: "Message not found" });
    const conversation = await getAuthorizedConversation(message.conversation, req.user._id);
    if (conversation === false) return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    if (!conversation) return res.status(404).json({ message: "Message not found" });
    const { emoji } = req.body;
    const existing = message.reactions.find(
      (reaction) => String(reaction.user) === String(req.user._id) && reaction.emoji === emoji
    );
    if (existing) message.reactions.pull(existing._id);
    else message.reactions.push({ user: req.user._id, emoji });
    await message.save();
    const updated = await Message.findById(message._id)
      .populate("sender", USER_FIELDS)
      .populate("attachment", "name description image");
    const event = { conversationId: String(conversation._id), message: updated };
    for (const participant of conversation.participants) {
      getIo()?.to(`user:${participant}`).emit("message:reaction", event);
    }
    res.json({ message: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validId(id)) return res.status(404).json({ message: "Message not found" });
    const message = await Message.findById(id);
    if (!message || String(message.sender) !== String(req.user._id)) {
      return res.status(404).json({ message: "Message not found" });
    }
    const conversation = await getAuthorizedConversation(message.conversation, req.user._id);
    if (conversation === false) return res.status(403).json({ message: CHAT_ACCESS_ERROR });
    if (!conversation) return res.status(404).json({ message: "Message not found" });
    await message.deleteOne();
    if (String(conversation.lastMessageAt) === String(message.createdAt)) {
      const latest = await Message.findOne({ conversation: conversation._id }).sort({ createdAt: -1 });
      await Conversation.updateOne(
        { _id: conversation._id },
        {
          $set: {
            lastMessage: latest?.text || (latest?.attachment ? "Shared a project" : ""),
            lastMessageAt: latest?.createdAt || null,
          },
        }
      );
    }
    const event = { conversationId: String(conversation._id), messageId: String(id) };
    for (const participant of conversation.participants) {
      getIo()?.to(`user:${participant}`).emit("message:deleted", event);
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const unreadCount = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id }).select("unreadCounts type project");
    const projectIds = conversations
      .filter((item) => item.type === "project" && item.project)
      .map((item) => item.project);
    const projectMemberships = await Project.find({
      _id: { $in: projectIds },
      $or: [{ owner: req.user._id }, { teamMembers: req.user._id }],
    }).select("_id");
    const visibleProjectIds = new Set(projectMemberships.map((project) => String(project._id)));
    const visible = conversations.filter(
      (item) => item.type !== "project" || visibleProjectIds.has(String(item.project))
    );
    const count = visible.reduce(
      (sum, item) => sum + (item.unreadCounts?.get(String(req.user._id)) || 0),
      0
    );
    res.json({ count });
  } catch (error) {
    next(error);
  }
};
