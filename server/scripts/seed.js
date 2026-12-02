import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Project from "../models/Project.js";

dotenv.config();

const demoUsers = [
  {
    name: "Alex Morgan",
    username: "alexmorgan",
    email: "alex@example.test",
    bio: "Full-stack developer exploring useful community tools.",
    skills: ["React", "Node.js", "MongoDB"],
    experience: "Intermediate",
  },
  {
    name: "Sam Rivera",
    username: "samrivera",
    email: "sam@example.test",
    bio: "Building accessible mobile and web experiences.",
    skills: ["TypeScript", "React Native", "UX"],
    experience: "Beginner",
  },
  {
    name: "Taylor Chen",
    username: "taylorchen",
    email: "taylor@example.test",
    bio: "Interested in data products and collaborative software.",
    skills: ["Python", "Data Science", "Express"],
    experience: "Advanced",
  },
];

const demoProjects = [
  {
    name: "Community Garden Planner",
    description: "Coordinate shared garden plots and seasonal tasks.",
    details: "A simple workspace for neighbors to plan planting, watering, and harvest schedules.",
    category: "Social Impact",
    technologies: ["React", "Express", "MongoDB"],
    requiredSkills: ["React", "UI Design"],
  },
  {
    name: "Study Sprint",
    description: "Plan focused study sessions with friends.",
    details: "Organize short learning goals, progress check-ins, and small study groups.",
    category: "Web Development",
    technologies: ["React", "Node.js", "Socket.IO"],
    requiredSkills: ["Node.js", "Testing"],
  },
  {
    name: "Open Data Explorer",
    description: "Turn public datasets into clear visual stories.",
    details: "A starter project for browsing, comparing, and explaining open datasets.",
    category: "Data Science",
    technologies: ["Python", "React", "Chart.js"],
    requiredSkills: ["Data Visualization", "Python"],
  },
];

const seed = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is disabled in production.");
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before seeding.");
  }
  if (!process.env.SEED_DEMO_PASSWORD || process.env.SEED_DEMO_PASSWORD.length < 6) {
    throw new Error("Set SEED_DEMO_PASSWORD to a value of at least 6 characters.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const users = [];

  for (const demoUser of demoUsers) {
    let user = await User.findOne({ email: demoUser.email });
    if (!user) {
      user = await User.create({
        ...demoUser,
        password: process.env.SEED_DEMO_PASSWORD,
      });
    }
    users.push(user);
  }

  for (let index = 0; index < demoProjects.length; index += 1) {
    const project = demoProjects[index];
    const owner = users[index];
    const existing = await Project.exists({ owner: owner._id, name: project.name });
    if (!existing) {
      await Project.create({
        ...project,
        owner: owner._id,
        lookingForMembers: true,
        teamSize: 4,
        status: "In Development",
      });
    }
  }
};

try {
  await seed();
  console.log("Seed complete: 3 demo users and 3 sample projects are available.");
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
