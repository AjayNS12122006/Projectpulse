import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Sun, Moon } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { applyTheme, getTheme } from "../utils/theme.js";

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(getTheme());
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const chooseTheme = (t) => {
    applyTheme(t);
    setTheme(t);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error("New passwords do not match");
    setSaving(true);
    try {
      await api.put("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success("Password updated");
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update password");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const themeBtn = (key, label, Icon) => (
    <button
      type="button"
      onClick={() => chooseTheme(key)}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition ${
        theme === key
          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
          : "border-slate-200 text-slate-600 hover:bg-slate-50"
      }`}
    >
      <Icon size={17} /> {label}
    </button>
  );

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

        <section className="card mt-6 p-6">
          <h2 className="font-semibold">Account</h2>
          <p className="mt-2 text-sm text-slate-600">{user?.name} (@{user?.username})</p>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </section>

        <section className="card mt-6 p-6">
          <h2 className="font-semibold">Appearance</h2>
          <div className="mt-4 flex gap-3">
            {themeBtn("light", "Light", Sun)}
            {themeBtn("dark", "Dark", Moon)}
          </div>
        </section>

        <section className="card mt-6 p-6">
          <h2 className="font-semibold">Change password</h2>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            <input type="password" name="currentPassword" value={form.currentPassword} onChange={handleChange} placeholder="Current password" required className="input" />
            <input type="password" name="newPassword" value={form.newPassword} onChange={handleChange} placeholder="New password (min 6 characters)" required minLength={6} className="input" />
            <input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Confirm new password" required className="input" />
            <button disabled={saving} className="btn-primary">
              {saving ? "Updating..." : "Update password"}
            </button>
          </form>
        </section>

        <section className="card mt-6 p-6">
          <button onClick={handleLogout} className="btn-secondary">Log out</button>
        </section>
      </div>
    </AppLayout>
  );
}