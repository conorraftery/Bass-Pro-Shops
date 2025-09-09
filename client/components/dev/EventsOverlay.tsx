import { useEffect, useMemo, useRef, useState } from "react";
import { instrumentAnalytics, shouldEnableOverlay, toggleOverlaySession } from "@/lib/analytics-debug";
import { Button } from "@/components/ui/button";

type Row = {
  id: string;
  ts: number;
  kind: "track" | "identify";
  name: string; // event or userId
  payload: any;
};

const MAX_ROWS = 100;

export default function EventsOverlay() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [showTrack, setShowTrack] = useState(true);
  const [showIdentify, setShowIdentify] = useState(true);
  const [showTraits, setShowTraits] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedTrait, setExpandedTrait] = useState<Record<string, boolean>>({});
  const panelRef = useRef<HTMLDivElement>(null);

  // Enable on hotkey Ctrl+J and from ?debug=events or session flag
  useEffect(() => {
    const initOpen = shouldEnableOverlay();
    setOpen(initOpen);

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "j" && (e.ctrlKey || e.metaKey)) {
        const next = toggleOverlaySession();
        setOpen(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Patch analytics when available
  useEffect(() => {
    const id = window.setInterval(instrumentAnalytics, 300);
    instrumentAnalytics();
    return () => window.clearInterval(id);
  }, []);

  // Listen to dispatched analytics events (attach first), then instrument and seed identity
  useEffect(() => {
    const onEvt = (e: Event) => {
      const detail: any = (e as CustomEvent).detail;
      if (!detail) return;
      const kind = detail.kind as "track" | "identify";
      const name = kind === "track" ? detail.event : detail.userId;
      setRows((prev) => {
        if (kind === "identify") {
          const idx = prev.findIndex((r) => r.kind === "identify");
          if (idx >= 0) {
            const updated = [...prev];
            const prevTraits = (updated[idx].payload?.traits ?? {}) as Record<string, any>;
            const keepName = updated[idx].name; // do not flip anonymous->userId on traits-only
            updated[idx] = {
              id: updated[idx].id,
              ts: detail.ts,
              kind: "identify",
              name: detail.traitsOnly ? keepName : name,
              payload: { userId: detail.traitsOnly ? keepName : name, traits: { ...prevTraits, ...(detail.traits || {}) }, isAnonymous: detail.isAnonymous },
            } as Row;
            return updated;
          }
          // if no identity exists yet, create one
        }
        const next: Row[] = [
          {
            id: `${detail.ts}-${prev.length}`,
            ts: detail.ts,
            kind,
            name,
            payload: kind === "track" ? { event: detail.event, properties: detail.properties } : { userId: detail.userId, traits: detail.traits, isAnonymous: detail.isAnonymous },
          },
          ...prev,
        ].slice(0, MAX_ROWS);
        return next;
      });
    };
    window.addEventListener("voyage:analytics" as any, onEvt as any);

    // After listener is attached, instrument and seed a row from current user
    instrumentAnalytics();
    const poll = window.setInterval(instrumentAnalytics, 300);
    try {
      const a: any = (window as any).analytics;
      const user = a?.user?.();
      const id = user?.id?.();
      const anon = user?.anonymousId?.();
      const sid = (() => { try { return sessionStorage.getItem("voyage_session_id"); } catch { return null; } })();
      const last = (() => { try { return sessionStorage.getItem("voyage_last_subscribed_session"); } catch { return null; } })();
      const subscribedThisLoad = !!sid && last === sid;
      const firstId = subscribedThisLoad ? (id || anon) : (anon || null);
      const traits = subscribedThisLoad ? user?.traits?.() : undefined;
      const isAnonymous = !subscribedThisLoad || (!!anon && firstId === anon);
      if (firstId) {
        const ts = Date.now();
        const seed: Row = { id: `${ts}-seed`, ts, kind: "identify", name: String(firstId), payload: { userId: String(firstId), traits, isAnonymous } };
        setRows((prev) => [seed, ...prev].slice(0, MAX_ROWS));
      }
    } catch {}

    return () => {
      window.removeEventListener("voyage:analytics" as any, onEvt as any);
      window.clearInterval(poll);
    };
  }, []);

  const identities = useMemo(() => rows.filter((r) => r.kind === "identify"), [rows]);
  const tracks = useMemo(() => rows.filter((r) => r.kind === "track"), [rows]);
  const latestTraits = useMemo(() => {
    const last = identities[0]; // rows are newest-first
    const traits = (last?.payload?.traits ?? {}) as Record<string, any>;
    return traits;
  }, [identities]);

  if (!open) return null;

  return (
    <div ref={panelRef} className="fixed bottom-4 right-4 z-[1000] w-[min(543px,calc(100vw-2rem))] rounded-lg border bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:bg-background/95">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="font-semibold">Events (live)</div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showIdentify} onChange={(e) => setShowIdentify(e.target.checked)} /> identities</label>
          <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showTrack} onChange={(e) => setShowTrack(e.target.checked)} /> events</label>
          <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showTraits} onChange={(e) => setShowTraits(e.target.checked)} /> traits</label>
          <Button size="sm" variant="ghost" onClick={() => setRows([])}>Clear</Button>
          <Button size="sm" onClick={() => copy(JSON.stringify(rows, null, 2))}>Copy</Button>
          <Button size="sm" variant="secondary" onClick={() => { toggleOverlaySession(false); setOpen(false); }}>Hide</Button>
        </div>
      </div>

      <div className="grid max-h-80 grid-cols-1 gap-2 overflow-auto md:grid-cols-3">
        {/* Identities */}
        <div className="space-y-2">
          <div className="sticky top-0 z-10 bg-white/80 p-1 font-semibold backdrop-blur">Identities</div>
          {showIdentify ? (
            identities.length === 0 ? (
              <div className="text-muted-foreground">—</div>
            ) : (
              identities.map((r) => (
                <div key={r.id} className="rounded border p-2">
                  <button className="flex w-full items-center justify-between" onClick={() => setExpanded((e) => ({ ...e, [r.id]: !e[r.id] }))} aria-expanded={!!expanded[r.id]}>
                    <div className="font-semibold text-left truncate">{r.payload?.isAnonymous ? `anonymousId: ${r.name}` : `userId: ${r.name}`}</div>
                    <div className="text-[10px] text-muted-foreground">{new Date(r.ts).toLocaleTimeString()}</div>
                  </button>
                  {expanded[r.id] ? (
                    <pre className="mt-1 overflow-auto whitespace-pre-wrap break-words text-[11px]">{JSON.stringify(r.payload, null, 2)}</pre>
                  ) : null}
                </div>
              ))
            )
          ) : null}
        </div>

        {/* Events */}
        <div className="space-y-2">
          <div className="sticky top-0 z-10 bg-white/80 p-1 font-semibold backdrop-blur">Events</div>
          {showTrack ? (
            tracks.length === 0 ? (
              <div className="text-muted-foreground">—</div>
            ) : (
              tracks.map((r) => (
                <div key={r.id} className="rounded border p-2">
                  <button className="flex w-full items-center justify-between" onClick={() => setExpanded((e) => ({ ...e, [r.id]: !e[r.id] }))} aria-expanded={!!expanded[r.id]}>
                    <div className="font-semibold text-left truncate">{r.name}</div>
                    <div className="text-[10px] text-muted-foreground">{new Date(r.ts).toLocaleTimeString()}</div>
                  </button>
                  {expanded[r.id] ? (
                    <pre className="mt-1 overflow-auto whitespace-pre-wrap break-words text-[11px]">{JSON.stringify(r.payload, null, 2)}</pre>
                  ) : null}
                </div>
              ))
            )
          ) : null}
        </div>

        {/* Traits */}
        <div className="space-y-2">
          <div className="sticky top-0 z-10 bg-white/80 p-1 font-semibold backdrop-blur">Traits (latest)</div>
          {showTraits ? (
            Object.keys(latestTraits).length === 0 ? (
              <div className="text-muted-foreground">—</div>
            ) : (
              Object.entries(latestTraits).map(([k, v]) => (
                <div key={k} className="rounded border p-2">
                  <button className="flex w-full items-start justify-between" onClick={() => setExpandedTrait((e) => ({ ...e, [k]: !e[k] }))} aria-expanded={!!expandedTrait[k]}>
                    <div className={`font-semibold text-left ${expandedTrait[k] ? "whitespace-normal break-all" : "truncate"}`}>{k}</div>
                    <div className="text-[10px] text-muted-foreground">{typeof v}</div>
                  </button>
                  {expandedTrait[k] ? (
                    <pre className="mt-1 overflow-auto whitespace-pre-wrap break-words text-[11px]">{JSON.stringify(v, null, 2)}</pre>
                  ) : null}
                </div>
              ))
            )
          ) : null}
        </div>
      </div>

      <div className="mt-2 text-[10px] text-muted-foreground">Ctrl/⌘+J • Persists this session • ?debug=events • Click a row to expand</div>
    </div>
  );
}

function copy(text: string) {
  try { navigator.clipboard.writeText(text); } catch {}
}
