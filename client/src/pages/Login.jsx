import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Users, Rocket, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";
import { reportApiError } from "../services/api.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form.identifier, form.password);
      toast.success("Welcome back!");
      navigate("/home");
    } catch (err) {
      reportApiError(err, "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-700 p-12 text-white lg:flex">
        <Link to="/" className="text-xl font-bold">ProjectPulse</Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Where student builders<br />find their team.
          </h2>
          <ul className="mt-8 space-y-4 text-indigo-100">
            <li className="flex items-center gap-3"><Users size={20} /> Find teammates by skill</li>
            <li className="flex items-center gap-3"><Rocket size={20} /> Showcase your projects</li>
            <li className="flex items-center gap-3"><MessageCircle size={20} /> Get feedback from the community</li>
          </ul>
        </div>
        <p className="text-sm text-indigo-200">Build. Share. Collaborate.</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight lg:mt-0">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-500">Log in to continue to ProjectPulse.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email or username</label>
              <input name="identifier" value={form.identifier} onChange={handleChange} placeholder="you@example.com" required className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Enter your password" required className="input" />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="mt-4 text-right text-sm">
            <Link to="/forgot-password" className="font-medium text-indigo-600 hover:underline">Forgot password?</Link>
          </div>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-indigo-600 hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}