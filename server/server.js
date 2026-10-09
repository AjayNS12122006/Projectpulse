import commentRoutes from "./routes/commentRoutes.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";
import joinRoutes from "./routes/joinRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import inviteRoutes from "./routes/inviteRoutes.js";
import updateRoutes from "./routes/updateRoutes.js";
import suggestionRoutes from "./routes/suggestionRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import githubRoutes from "./routes/githubRoutes.js";
dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "ProjectPulse API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", commentRoutes);
app.use("/api", savedRoutes);
app.use("/api", joinRoutes);
app.use("/api", inviteRoutes);
app.use("/api", updateRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", suggestionRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", githubRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    message: err.message || "Server error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));