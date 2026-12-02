import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

const Landing = lazy(() => import("./pages/Landing.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Home = lazy(() => import("./pages/Home.jsx"));
const CreateProject = lazy(() => import("./pages/CreateProject.jsx"));
const ProjectDetails = lazy(() => import("./pages/ProjectDetails.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const EditProfile = lazy(() => import("./pages/EditProfile.jsx"));
const ComingSoon = lazy(() => import("./pages/ComingSoon.jsx"));
const Search = lazy(() => import("./pages/Search.jsx"));
const Explore = lazy(() => import("./pages/Explore.jsx"));
const SavedProjects = lazy(() => import("./pages/SavedProjects.jsx"));
const FindTeammates = lazy(() => import("./pages/FindTeammates.jsx"));
const Notifications = lazy(() => import("./pages/Notifications.jsx"));
const MyProjects = lazy(() => import("./pages/MyProjects.jsx"));
const ProjectDashboard = lazy(() => import("./pages/ProjectDashboard.jsx"));
const EditProject = lazy(() => import("./pages/EditProject.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Messages = lazy(() => import("./pages/Messages.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));

const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center text-slate-500">
            Loading page...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/home" element={guard(<Home />)} />
          <Route path="/create" element={guard(<CreateProject />)} />
          <Route path="/projects/:id" element={guard(<ProjectDetails />)} />
          <Route path="/u/:username" element={guard(<Profile />)} />
          <Route path="/profile/edit" element={guard(<EditProfile />)} />
          <Route path="/search" element={guard(<Search />)} />
          <Route path="/explore" element={guard(<Explore />)} />
          <Route path="/projects/:id/edit" element={guard(<EditProject />)} />
          <Route path="/my-projects" element={guard(<MyProjects />)} />
          <Route path="/saved" element={guard(<SavedProjects />)} />
          <Route path="/teammates" element={guard(<FindTeammates />)} />
          <Route path="/notifications" element={guard(<Notifications />)} />
          <Route path="/messages" element={guard(<Messages />)} />
          <Route path="/messages/:conversationId" element={guard(<Messages />)} />
          <Route path="/settings" element={guard(<Settings />)} />
          <Route path="/projects/:id/dashboard" element={guard(<ProjectDashboard />)} />
          <Route path="*" element={guard(<ComingSoon title="This page" />)} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}