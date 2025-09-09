import { useEffect, useMemo, useState } from "react";

function getUserId(): string | null {
  // Show only if user subscribed in THIS page load (per-load session id)
  try {
    const sid = sessionStorage.getItem("voyage_session_id");
    const last = sessionStorage.getItem("voyage_last_subscribed_session");
    if (!sid || last !== sid) return null;
    const saved = localStorage.getItem("voyage_newsletter_prefs_v1");
    if (saved) {
      const { email } = JSON.parse(saved) as { email?: string };
      if (email && String(email).trim()) return String(email).trim();
    }
  } catch {}
  return null;
}

export function useProfileDestinations() {
  const [data, setData] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Create a fresh per-load session id on mount
  useEffect(() => {
    try {
      const sid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("voyage_session_id", sid);
    } catch {}
    setUserId(getUserId());
  }, []);

  // React to subscribe events/storage changes to update userId immediately
  useEffect(() => {
    const onChange = () => setUserId(getUserId());
    window.addEventListener("voyage:subscribed" as any, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("voyage:subscribed" as any, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  useEffect(() => {
    let active = true;

    // Seed from localStorage immediately for instant personalization
    try {
      const sid = sessionStorage.getItem("voyage_session_id");
      const last = sessionStorage.getItem("voyage_last_subscribed_session");
      const saved = localStorage.getItem("voyage_newsletter_prefs_v1");
      if (sid && last === sid && saved) {
        const { email, selected } = JSON.parse(saved) as { email?: string; selected?: string[] };
        if (email && Array.isArray(selected) && selected.length && active) setData(selected);
      }
    } catch {}

    // Remote Profiles fetch disabled by default to avoid client fetch errors in preview.
    // Uncomment below to enable server-backed profile fetch.
    // (Keeps showing user-selected destinations instantly.)
    // const ENABLE_REMOTE_PROFILE = true;
    const ENABLE_REMOTE_PROFILE = false;
    async function run() {
      if (!userId || !ENABLE_REMOTE_PROFILE) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/segment/profile?userId=${encodeURIComponent(userId)}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || json?.error || "Failed");
        const dests = (json?.traits?.destinations || json?.destinations) as string[] | undefined;
        if (active) setData(Array.isArray(dests) ? dests : []);
      } catch (e: any) {
        if (active) setError(e?.message ?? "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    }
    run();
    return () => {
      active = false;
    };
  }, [userId]);

  return { destinations: data, error, loading, userId } as const;
}

export function matchDealsByDestinations<T extends { title: string; desc: string }>(
  deals: T[],
  destinations: string[],
) {
  const patterns = destinations.map((d) => new RegExp(d.replace(/\s+/g, "\\s*"), "i"));
  return deals.filter((deal) => patterns.some((re) => re.test(deal.title) || re.test(deal.desc)));
}
