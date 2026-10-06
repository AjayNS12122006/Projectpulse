import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import AppLayout from "../components/AppLayout.jsx";
import api from "../services/api.js";
import { CATEGORIES, STATUSES } from "../utils/constants.js";

const Field = ({ label, hint, children }) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
    {children}
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

export default function CreateProject() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    details: "",
    image: "",
    category: "Web Development",
    technologies: "",
    githubUrl: "",
    demoUrl: "",
    status: "Idea",
    lookingForMembers: false,
    requiredSkills: "",
    teamSize: 1,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/projects", { ...form, teamSize: Number(form.teamSize) || 1 });
      toast.success("Project published!");
      navigate("/home");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create project");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">Create a project</h1>
        <p className="mt-1 text-slate-500">Share what you are building with the community.</p>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6">
          <Field label="Project name *">
            <input name="name" value={form.name} onChange={handleChange} required maxLength={100} placeholder="AI Interview Practice System" className="input" />
          </Field>

          <Field label="Short description *" hint={`${form.description.length}/300`}>
            <textarea name="description" value={form.description} onChange={handleChange} required maxLength={300} rows={2} placeholder="One or two sentences about your project" className="input" />
          </Field>

          <Field label="Detailed description">
            <textarea name="details" value={form.details} onChange={handleChange} rows={5} placeholder="Explain the problem, the solution, and the plan" className="input" />
          </Field>

          <Field label="Cover image URL" hint="Optional. Paste a link to an image. Uploads come later.">
            <input name="image" value={form.image} onChange={handleChange} placeholder="https://..." className="input" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category">
              <select name="category" value={form.category} onChange={handleChange} className="input">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select name="status" value={form.status} onChange={handleChange} className="input">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Technologies" hint="Separate with commas">
            <input name="technologies" value={form.technologies} onChange={handleChange} placeholder="React, Node.js, MongoDB" className="input" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="GitHub URL">
              <input name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/you/repo" className="input" />
            </Field>
            <Field label="Live demo URL">
              <input name="demoUrl" value={form.demoUrl} onChange={handleChange} placeholder="https://..." className="input" />
            </Field>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-sm font-medium">
              <input type="checkbox" name="lookingForMembers" checked={form.lookingForMembers} onChange={handleChange} className="h-4 w-4 accent-indigo-600" />
              I am looking for teammates
            </label>

            {form.lookingForMembers && (
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <Field label="Required skills" hint="Separate with commas">
                  <input name="requiredSkills" value={form.requiredSkills} onChange={handleChange} placeholder="React, Python" className="input" />
                </Field>
                <Field label="Team size">
                  <input type="number" name="teamSize" min={1} max={50} value={form.teamSize} onChange={handleChange} className="input" />
                </Field>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Publishing..." : "Publish project"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}