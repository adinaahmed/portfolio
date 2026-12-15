// Live GitHub data (stars, languages, last update) for projects that link to a public repo.
// Results are cached in localStorage; if the API fails the cards simply show their static data.
import { useEffect, useState } from "react";
import { profile, projects } from "./portfolio";

export interface RepoStats {
  stars: number;
  updated: string; // ISO date of the last push
  languages: { name: string; share: number }[]; // share 0-1, biggest first
}

type StatsByRepo = Record<string, RepoStats>; // key: "owner/repo" in lower case

const CACHE_KEY = "koi-pond:github:v1";
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours
const API = "https://api.github.com";

interface CacheEntry {
  at: number;
  user: string;
  repos: StatsByRepo;
}

/** "https://github.com/owner/repo" -> "owner/repo" (lower case), or null. */
export function repoKey(url: string | undefined) {
  if (!url) return null;
  const m = url.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  return m ? `${m[1]}/${m[2].replace(/\.git$/, "")}`.toLowerCase() : null;
}

function readCache(): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry;
    return entry && entry.user === profile.githubUsername && typeof entry.repos === "object" ? entry : null;
  } catch {
    return null;
  }
}

function writeCache(repos: StatsByRepo) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), user: profile.githubUsername, repos }));
  } catch {
    // Storage full or disabled: just skip caching.
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return (await res.json()) as T;
}

interface ApiRepo {
  name: string;
  full_name: string;
  stargazers_count: number;
  pushed_at: string;
}

async function fetchStats(): Promise<StatsByRepo> {
  const wanted = new Set(projects.map((p) => repoKey(p.github)).filter((k): k is string => Boolean(k)));
  if (!wanted.size) return {};
  const repos = await getJson<ApiRepo[]>(`/users/${encodeURIComponent(profile.githubUsername)}/repos?per_page=100&sort=pushed`);
  // Group projects can live under a teammate's account: fetch those repos one by one.
  const own = new Set(repos.map((r) => r.full_name.toLowerCase()));
  const others = await Promise.all(
    [...wanted].filter((k) => !own.has(k)).map((k) => getJson<ApiRepo>(`/repos/${k}`).catch(() => null)),
  );
  for (const r of others) if (r) repos.push(r);
  const out: StatsByRepo = {};
  await Promise.all(
    repos
      .filter((r) => wanted.has(r.full_name.toLowerCase()))
      .map(async (r) => {
        let languages: RepoStats["languages"] = [];
        try {
          const bytes = await getJson<Record<string, number>>(`/repos/${r.full_name}/languages`);
          const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
          languages = Object.entries(bytes)
            .map(([name, n]) => ({ name, share: n / total }))
            .sort((a, b) => b.share - a.share);
        } catch {
          // Stars and dates are still useful without languages.
        }
        out[r.full_name.toLowerCase()] = { stars: r.stargazers_count, updated: r.pushed_at, languages };
      }),
  );
  return out;
}

let inflight: Promise<StatsByRepo | null> | null = null;

/** Fresh cache, else the API, else stale cache, else null. Never throws. */
export function loadGithubStats(): Promise<StatsByRepo | null> {
  if (inflight) return inflight;
  inflight = (async () => {
    const cached = readCache();
    if (cached && Date.now() - cached.at < CACHE_TTL) return cached.repos;
    try {
      const fresh = await fetchStats();
      writeCache(fresh);
      return fresh;
    } catch {
      return cached?.repos ?? null;
    }
  })();
  return inflight;
}

/** Live stats for one repo URL, or null while loading / unavailable. */
export function useRepoStats(url: string | undefined) {
  const key = repoKey(url);
  const [stats, setStats] = useState<RepoStats | null>(null);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    loadGithubStats().then((all) => {
      if (alive) setStats(all?.[key] ?? null);
    });
    return () => {
      alive = false;
    };
  }, [key]);
  return key ? stats : null;
}
