import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import { notify } from "../utils/notify.js";

const USER_FIELDS = "name username profileImage";

const format = (comment, userId) => {
  const obj = comment.toObject();
  obj.isLiked = userId ? comment.likes.some((id) => id.equals(userId)) : false;
  obj.likesCount = comment.likes.length;
  delete obj.likes;
  return obj;
};

export const getComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 100, 100);
    const filter = { project: id };
    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("user", USER_FIELDS),
      Comment.countDocuments(filter),
    ]);

    res.json({
      comments: comments.map((c) => format(c, req.user?._id)),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, parentComment } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Project not found" });
    }
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Replies are one level deep: a reply to a reply attaches to the top comment
    let parentId = null;
    let parentAuthor = null;
    if (parentComment) {
      if (!mongoose.isValidObjectId(parentComment)) {
        return res.status(400).json({ message: "Invalid parent comment" });
      }
      const parent = await Comment.findOne({ _id: parentComment, project: id });
      if (!parent) return res.status(404).json({ message: "Parent comment not found" });
      parentId = parent.parentComment || parent._id;
      parentAuthor = parent.user;
    }

    const comment = await Comment.create({
      user: req.user._id,
      project: id,
      content,
      parentComment: parentId,
    });
    await Project.findByIdAndUpdate(id, { $inc: { commentsCount: 1 } });
    await comment.populate("user", USER_FIELDS);
          // Tell the person being replied to
    if (parentAuthor) {
      await notify({
        recipient: parentAuthor,
        sender: req.user._id,
        type: "reply",
        project: project._id,
        message: `replied to your comment on "${project.name}"`,
      });
    }

    // Tell the owner, unless they already got the reply notification
    if (!parentAuthor || String(parentAuthor) !== String(project.owner)) {
      await notify({
        recipient: project.owner,
        sender: req.user._id,
        type: "comment",
        project: project._id,
        message: `commented on your project "${project.name}"`,
      });
    }

    res.status(201).json({ comment: format(comment, req.user._id) });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (!comment.user.equals(req.user._id)) {
      return res.status(403).json({ message: "You can only delete your own comments" });
    }

    // Delete the comment and any replies under it
    const replies = await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();
    await Project.findByIdAndUpdate(comment.project, {
      $inc: { commentsCount: -(1 + replies.deletedCount) },
    });

    res.json({ message: "Comment deleted", removed: 1 + replies.deletedCount });
  } catch (error) {
    next(error);
  }
};

export const toggleCommentLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const comment = await Comment.findById(id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const liked = comment.likes.some((u) => u.equals(req.user._id));
    const updated = await Comment.findByIdAndUpdate(
      id,
      liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
      { new: true }
    );

    res.json({ isLiked: !liked, likesCount: updated.likes.length });
  } catch (error) {
    next(error);
  }
};