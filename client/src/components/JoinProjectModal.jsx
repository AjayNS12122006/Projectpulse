import { useState } from "react";
import { X } from "lucide-react";

export default function JoinProjectModal({ projectName, onClose, onSubmit }) {
  const [form, setForm] = useState({ message: "", skills: "", availability: "Part-time" });
  const [sending, setSending] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const ok = await onSubmit(form);
    setSending(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="card w-full max-w-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">Join project</h2>
            <p className="text-sm text-slate-500">{projectName}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Why do you want to join? *
            </label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              required
              maxLength={500}
              rows={4}
              className="input"
            />
            <p className="mt-1 text-xs text-slate-500">{form.message.length}/500</p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              What skills can you contribute?
            </label>
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="React, Node.js (separate with commas)"
              className="input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Availability</label>
            <select name="availability" value={form.availability} onChange={handleChange} className="input">
              <option>Part-time</option>
              <option>Full-time</option>
              <option>Weekends</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={sending || !form.message.trim()} className="btn-primary">
              {sending ? "Sending..." : "Send request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}