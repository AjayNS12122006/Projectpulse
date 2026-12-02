import crypto from "crypto";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const smtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS);

const escapeHtml = (value = "") =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const sendResetEmail = async ({ email, name, token }) => {
  const clientUrl = process.env.CLIENT_URL;
  const resetUrl = `${clientUrl}/reset-password/${token}`;
  const safeName = escapeHtml(name || "there");

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Reset your ProjectPulse password",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#f8fafc;padding:32px 24px;color:#0f172a;">
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h2 style="margin:0 0 12px;color:#312e81;">Reset your password</h2>
          <p style="margin:0 0 20px;line-height:1.6;">Hi ${safeName},</p>
          <p style="margin:0 0 20px;line-height:1.6;">We received a request to reset your password for ProjectPulse. If this was you, click the button below.</p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;">Reset password</a>
          </div>
          <p style="margin:0 0 16px;line-height:1.6;">This link expires in 30 minutes. If you did not request this, you can safely ignore this email.</p>
          <p style="margin:0;line-height:1.6;">ProjectPulse Team</p>
        </div>
      </div>
    `,
  });
};

export const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  profileImage: user.profileImage,
  bio: user.bio,
  college: user.college,
  location: user.location,
  skills: user.skills,
  github: user.github,
  linkedin: user.linkedin,
  portfolio: user.portfolio,
    experience: user.experience,
  followers: user.followers,
  following: user.following,
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, username, email, password } = req.body;

    const emailTaken = await User.findOne({ email: email.toLowerCase() });
    if (emailTaken) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const usernameTaken = await User.findOne({ username: username.toLowerCase() });
    if (usernameTaken) {
      return res.status(400).json({ message: "Username is already taken" });
    }

    const user = await User.create({ name, username, email, password });

    res.status(201).json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const value = identifier.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: value }, { username: value }],
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      token: generateToken(user._id),
      user: userResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: userResponse(req.user) });
};

export const forgotPassword = async (req, res, next) => {
  try {
    if (!smtpConfigured()) {
      return res.status(503).json({ message: "Password reset email is not configured" });
    }
    const email = (req.body.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      const hash = crypto.createHash("sha256").update(token).digest("hex");
      user.resetPasswordToken = hash;
      user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
      await user.save();
      await sendResetEmail({ email: user.email, name: user.name, token });
    }

    res.json({
      message: "If an account with that email exists, a reset link has been sent.",
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    const { token } = req.params;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hash,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpires +password");

    if (!user) {
      return res.status(400).json({ message: "Reset link is invalid or has expired" });
    }

    user.password = password;
    user.resetPasswordToken = "";
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword; // hashed by the pre-save hook
    await user.save();
    res.json({ message: "Password updated" });
  } catch (error) {
    next(error);
  }
};