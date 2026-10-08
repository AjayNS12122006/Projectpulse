import Notification from "../models/Notification.js";

// Types that should only notify once per sender and project
const ONCE_ONLY = ["follow_user", "follow_project", "like"];

// Never throws: a failed notification must not break the main action
export const notify = async ({ recipient, sender, type, project = null, message }) => {
  try {
    if (!recipient || String(recipient) === String(sender)) return;

    if (ONCE_ONLY.includes(type)) {
      const exists = await Notification.exists({ recipient, sender, type, project });
      if (exists) return;
    }

    await Notification.create({ recipient, sender, type, project, message });
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};