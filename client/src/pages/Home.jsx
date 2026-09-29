import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold">Hello, {user?.name} 👋</h1>
        <p className="mt-2 text-slate-500">
          You are logged in. The project feed will appear here in Step 6.
        </p>
      </main>
    </div>
  );
}