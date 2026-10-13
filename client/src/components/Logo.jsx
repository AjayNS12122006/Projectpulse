export default function Logo({ size = "md" }) {
  const box = size === "lg" ? 40 : 32;
  const text = size === "lg" ? "text-2xl" : "text-lg";

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={box} height={box} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="pp-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4f46e5" />
            <stop offset="1" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#pp-grad)" />
        <path
          d="M5 17h6l3-8 4 15 3-9h6"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`${text} font-bold tracking-tight text-slate-900`}>
        Project<span className="text-indigo-600">Pulse</span>
      </span>
    </span>
  );
}