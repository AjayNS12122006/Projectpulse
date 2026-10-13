import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import CreateProject from "./pages/CreateProject.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import Profile from "./pages/Profile.jsx";
import EditProfile from "./pages/EditProfile.jsx";
import ComingSoon from "./pages/ComingSoon.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Search from "./pages/Search.jsx";
import Explore from "./pages/Explore.jsx";
import SavedProjects from "./pages/SavedProjects.jsx";
import FindTeammates from "./pages/FindTeammates.jsx";
import Notifications from "./pages/Notifications.jsx";
import MyProjects from "./pages/MyProjects.jsx";
import ProjectDashboard from "./pages/ProjectDashboard.jsx";
import EditProject from "./pages/EditProject.jsx";
import Settings from "./pages/Settings.jsx";
import Messages from "./pages/Messages.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";

const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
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
      {/* Not built yet */}
      <Route path="/explore" element={guard(<ComingSoon title="Explore" />)} />
      <Route path="/my-projects" element={guard(<MyProjects />)} />
      <Route path="/saved" element={guard(<SavedProjects />)} />
      <Route path="/teammates" element={guard(<FindTeammates />)} />
      <Route path="/notifications" element={guard(<Notifications />)} />
      <Route path="/messages" element={guard(<Messages />)} />
      <Route path="/messages/:conversationId" element={guard(<Messages />)} />
      <Route path="/settings" element={guard(<Settings />)} />
      <Route path="/projects/:id/dashboard" element={guard(<ProjectDashboard />)} />

      {/* Any unknown address */}
      <Route path="*" element={guard(<ComingSoon title="This page" />)} />
    </Routes>
  );
}