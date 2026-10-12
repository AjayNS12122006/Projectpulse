import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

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