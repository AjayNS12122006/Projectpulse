import { FolderKanban, Users, Heart } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const stats = [
  { label: "Projects", value: 0, icon: FolderKanban },
  { label: "Followers", value: 0, icon: Users },
  { label: "Likes received", value: 0, icon: Heart },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold tracking-tight">
        Welcome back, {user?.name?.split(" ")[0]} 👋
      </h1>
      <p className="mt-1 text-slate-500">Here is what is happening on ProjectPulse.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
              <Icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-8 p-10 text-center">
        <h2 className="text-lg font-semibold">Your feed is empty</h2>
        <p className="mt-1 text-sm text-slate-500">
          Projects from the community will show up here after Step 6.
        </p>
      </div>
    </AppLayout>
  );
}