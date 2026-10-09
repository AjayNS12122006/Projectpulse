const CACHE_MS = 10 * 60 * 1000;
const cache = new Map();

// Accepts https://github.com/owner/repo, with optional .git or extra path
export const parseRepo = (url) => {
  const match = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:[/?#].*)?$/i.exec(
    (url || "").trim()
  );
  return match ? { owner: match[1], repo: match[2] } : null;
};

export const fetchRepo = async (owner, repo) => {
  const key = `${owner}/${repo}`.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.data;

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ProjectPulse",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });

  if (res.status === 404) {
    const err = new Error("Repository not found or it is private");
    err.statusCode = 404;
    throw err;
  }
  if (res.status === 403 || res.status === 429) {
    const err = new Error("GitHub rate limit reached. Try again later");
    err.statusCode = 429;
    throw err;
  }
  if (!res.ok) {
    const err = new Error("Could not reach GitHub");
    err.statusCode = 502;
    throw err;
  }

  const r = await res.json();
  const data = {
    name: r.full_name,
    description: r.description,
    stars: r.stargazers_count,
    forks: r.forks_count,
    openIssues: r.open_issues_count,
    language: r.language,
    updatedAt: r.pushed_at || r.updated_at,
    url: r.html_url,
  };
  cache.set(key, { time: Date.now(), data });
  return data;
};