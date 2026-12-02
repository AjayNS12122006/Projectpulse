import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Users, Rocket, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";
import { reportApiError } from "../services/api.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", username: "", email: "", password: "", confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error("Passwords do not match");
    }
    setSubmitting(true);
    try {
      const data = { ...form };
      delete data.confirmPassword;
      await register(data);
      toast.success("Account created!");
      navigate("/home");
    } catch (err) {
      reportApiError(err, "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-700 p-12 text-white lg:flex">
        <Link to="/" className="text-xl font-bold">ProjectPulse</Link>
        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Turn your ideas into<br />projects people join.
          </h2>
          <ul className="mt-8 space-y-4 text-indigo-100">
            <li className="flex items-center gap-3"><Users size={20} /> Find teammates by skill</li>
            <li className="flex items-center gap-3"><Rocket size={20} /> Showcase your projects</li>
            <li className="flex items-center gap-3"><MessageCircle size={20} /> Get feedback from the community</li>
          </ul>
        </div>
        <p className="text-sm text-indigo-200">Build. Share. Collaborate.</p>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight lg:mt-0">Create your account</h1>
          <p className="mt-2 text-sm text-slate-500">It only takes a minute.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Ajay N.S." required className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Username</label>
              <input name="username" value={form.username} onChange={handleChange} placeholder="ajay" required className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" required minLength={6} className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat your password" required className="input" />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-indigo-600 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}