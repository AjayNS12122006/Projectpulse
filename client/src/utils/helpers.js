export const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  const steps = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [name, secs] of steps) {
    const n = Math.floor(seconds / secs);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
};

export const statusStyles = {
  Idea: "bg-slate-100 text-slate-700",
  Planning: "bg-blue-50 text-blue-700",
  "In Development": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Paused: "bg-rose-50 text-rose-700",
};

const gradients = [
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-rose-500",
  "from-sky-500 to-indigo-500",
  "from-pink-500 to-purple-500",
];

// Picks a stable gradient for a project that has no cover image
export const gradientFor = (text = "") => {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) % 1000;
  return gradients[hash % gradients.length];
};
export const withProtocol = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);