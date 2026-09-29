import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import api from "../services/api.js";

export default function Landing() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setStatus(`Connected: ${res.data.app}`))
      .catch(() => setStatus("Cannot reach the API"));
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white">
      <Zap size={48} />
      <h1 className="text-5xl font-bold">Build. Share. Collaborate.</h1>
      <p className="rounded-full bg-white/20 px-4 py-2 text-sm">{status}</p>
      <div className="flex gap-3">
  <Link to="/register" className="rounded-lg bg-white px-5 py-2 font-medium text-indigo-600">
    Start Building
  </Link>
  <Link to="/login" className="rounded-lg border border-white px-5 py-2 font-medium">
    Log in
  </Link>
</div>
    </div>
  );
}