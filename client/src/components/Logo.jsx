import { Zap } from "lucide-react";

export default function Logo({ size = "md" }) {
  const box = size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const icon = size === "lg" ? 22 : 18;
  const text = size === "lg" ? "text-2xl" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2">
      <span className={`flex ${box} items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm`}>
        <Zap size={icon} fill="currentColor" />
      </span>
      <span className={`${text} font-bold tracking-tight text-slate-900`}>
        Project<span className="text-indigo-600">Pulse</span>
      </span>
    </span>
  );
}