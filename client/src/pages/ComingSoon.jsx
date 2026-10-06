import { Link } from "react-router-dom";
import { Hammer } from "lucide-react";
import AppLayout from "../components/AppLayout.jsx";

export default function ComingSoon({ title = "This page" }) {
  return (
    <AppLayout>
      <div className="card mx-auto mt-10 max-w-md p-10 text-center">
        <div className="mx-auto mb-4 inline-flex rounded-full bg-indigo-50 p-4 text-indigo-600">
          <Hammer size={28} />
        </div>
        <h1 className="text-xl font-bold">{title} is coming soon</h1>
        <p className="mt-2 text-sm text-slate-500">
          We are building this in a later step.
        </p>
        <Link to="/home" className="btn-primary mt-6">Back to feed</Link>
      </div>
    </AppLayout>
  );
}