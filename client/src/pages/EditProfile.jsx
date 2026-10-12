import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AppLayout from "../components/AppLayout.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ImageUpload from "../components/ImageUpload.jsx";
const Field = ({ label, hint, children }) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
    {children}
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: user.name || "",
    bio: user.bio || "",
    college: user.college || "",
    location: user.location || "",
    skills: (user.skills || []).join(", "),
    github: user.github || "",
    linkedin: user.linkedin || "",
    portfolio: user.portfolio || "",
    profileImage: user.profileImage || "",
    experience: user.experience || "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.put(`/users/${user._id}`, form);
      updateUser(res.data.user);
      toast.success("Profile updated");
      navigate(`/u/${user.username}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">Edit profile</h1>
        <p className="mt-1 text-slate-500">Tell the community who you are and what you build.</p>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6">
          <Field label="Full name">
            <input name="name" value={form.name} onChange={handleChange} required className="input" />
          </Field>

          <Field label="Bio" hint={`${form.bio.length}/300`}>
            <textarea name="bio" value={form.bio} onChange={handleChange} maxLength={300} rows={3} placeholder="Computer Science Student | Full Stack Developer" className="input" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="College">
              <input name="college" value={form.college} onChange={handleChange} className="input" />
            </Field>
            <Field label="Location">
              <input name="location" value={form.location} onChange={handleChange} placeholder="Neyveli, Tamil Nadu" className="input" />
            </Field>
          </div>
                    <Field label="Experience level">
            <select name="experience" value={form.experience} onChange={handleChange} className="input">
              <option value="">Not specified</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </Field>

          <Field label="Skills" hint="Separate with commas">
            <input name="skills" value={form.skills} onChange={handleChange} placeholder="Java, React, Node.js, MongoDB" className="input" />
          </Field>

                   <Field label="Profile picture" hint="Optional. Up to 5 MB.">
            <ImageUpload round value={form.profileImage} onChange={(url) => setForm({ ...form, profileImage: url })} />
          </Field>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="GitHub">
              <input name="github" value={form.github} onChange={handleChange} placeholder="github.com/you" className="input" />
            </Field>
            <Field label="LinkedIn">
              <input name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="linkedin.com/in/you" className="input" />
            </Field>
            <Field label="Portfolio">
              <input name="portfolio" value={form.portfolio} onChange={handleChange} placeholder="yoursite.com" className="input" />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}