import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import UserCard from "../components/UserCard.jsx";
import InviteModal from "../components/InviteModal.jsx";
import api, { reportApiError } from "../services/api.js";

export default function FindTeammates() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ skill: "", college: "", experience: "" });
  const [inviting, setInviting] = useState(null);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  // Wait 400ms after typing stops before searching
  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const params = { limit: 30, excludeMe: "true" };
      if (filters.skill.trim()) params.skill = filters.skill.trim();
      if (filters.college.trim()) params.college = filters.college.trim();
      if (filters.experience) params.experience = filters.experience;

      api
        .get("/users", { params, signal: controller.signal })
        .then((res) => setUsers(res.data.users))
        .catch((error) => {
          if (!controller.signal.aborted) reportApiError(error, "Could not load developers");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters]);

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold tracking-tight">Find teammates</h1>
      <p className="mt-1 text-slate-500">Search developers by skill, college, or experience.</p>

      <div className="card mt-6 grid gap-4 p-4 sm:grid-cols-3">
        <input
          name="skill"
          value={filters.skill}
          onChange={handleChange}
          placeholder="Skill or technology (React, Python...)"
          className="input"
        />
        <input
          name="college"
          value={filters.college}
          onChange={handleChange}
          placeholder="College"
          className="input"
        />
        <select name="experience" value={filters.experience} onChange={handleChange} className="input">
          <option value="">Any experience</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {loading ? (
          <>
            <div className="card h-28 animate-pulse bg-slate-100" />
            <div className="card h-28 animate-pulse bg-slate-100" />
          </>
        ) : users.length === 0 ? (
          <div className="card col-span-full p-10 text-center text-slate-500">
            No developers match these filters.
          </div>
        ) : (
          users.map((u) => (
            <div key={u._id} className="flex flex-col gap-2">
              <UserCard user={u} />
              <button onClick={() => setInviting(u)} className="btn-secondary !py-2">
                <UserPlus size={16} /> Invite to project
              </button>
            </div>
          ))
        )}
      </div>

      {inviting && <InviteModal person={inviting} onClose={() => setInviting(null)} />}
    </AppLayout>
  );
}