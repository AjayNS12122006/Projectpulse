import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES, STATUSES } from "../utils/constants.js";
import ImageUpload from "../components/ImageUpload.jsx";
const Field = ({ label, hint, children }) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
    {children}
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

export default function EditProject() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [allowed, setAllowed] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/projects/${id}`)
      .then((res) => {
        const p = res.data.project;
        if (String(p.owner?._id) !== String(user._id)) {
          setAllowed(false);
          return;
        }
        setForm({
          name: p.name,
          description: p.description,
          details: p.details || "",
          image: p.image || "",
          category: p.category,
          technologies: (p.technologies || []).join(", "),
          githubUrl: p.githubUrl || "",
          demoUrl: p.demoUrl || "",
          status: p.status,
          lookingForMembers: !!p.lookingForMembers,
          requiredSkills: (p.requiredSkills || []).join(", "),
          teamSize: p.teamSize || 1,
        });
      })
      .catch(() => setAllowed(false))
      .finally(() => setLoading(false));
  }, [id, user._id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/projects/${id}`, { ...form, teamSize: Number(form.teamSize) || 1 });
      toast.success("Project updated");
      navigate(`/projects/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this project? Its comments, updates and suggestions will be removed too.")) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted");
      navigate("/my-projects");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete project");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="card mx-auto h-96 max-w-2xl animate-pulse bg-slate-100" />
      </AppLayout>
    );
  }

  if (!allowed || !form) {
    return (
      <AppLayout>
        <div className="card p-10 text-center">
          <h1 className="text-lg font-semibold">You can only edit your own projects</h1>
          <Link to="/home" className="btn-primary mt-5">Back to feed</Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">Edit project</h1>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6">
          <Field label="Project name *">
            <input name="name" value={form.name} onChange={handleChange} required maxLength={100} className="input" />
          </Field>

          <Field label="Short description *" hint={`${form.description.length}/300`}>
            <textarea name="description" value={form.description} onChange={handleChange} required maxLength={300} rows={2} className="input" />
          </Field>

          <Field label="Detailed description">
            <textarea name="details" value={form.details} onChange={handleChange} rows={5} className="input" />
          </Field>

                 <Field label="Cover image" hint="JPG or PNG, up to 5 MB.">
            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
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
            <input name="technologies" value={form.technologies} onChange={handleChange} className="input" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="GitHub URL">
              <input name="githubUrl" value={form.githubUrl} onChange={handleChange} className="input" />
            </Field>
            <Field label="Live demo URL">
              <input name="demoUrl" value={form.demoUrl} onChange={handleChange} className="input" />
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
                  <input name="requiredSkills" value={form.requiredSkills} onChange={handleChange} className="input" />
                </Field>
                <Field label="Team size">
                  <input type="number" name="teamSize" min={1} max={50} value={form.teamSize} onChange={handleChange} className="input" />
                </Field>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button type="button" onClick={handleDelete} className="flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:underline">
              <Trash2 size={16} /> Delete project
            </button>
            <div className="flex gap-3">
              <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}