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
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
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

  // Listen to dispatched analytics events
  useEffect(() => {
    const onEvt = (e: Event) => {
      const detail: any = (e as CustomEvent).detail;
      if (!detail) return;
      const kind = detail.kind as "track" | "identify";
      const name = kind === "track" ? detail.event : detail.userId;
      setRows((prev) => {
        const next: Row[] = [
          {
            id: `${detail.ts}-${prev.length}`,
            ts: detail.ts,
            kind,
            name,
            payload: kind === "track" ? { event: detail.event, properties: detail.properties } : { userId: detail.userId, traits: detail.traits },
          },
          ...prev,
        ].slice(0, MAX_ROWS);
        return next;
      });
    };
    window.addEventListener("voyage:analytics" as any, onEvt as any);
    return () => window.removeEventListener("voyage:analytics" as any, onEvt as any);
  }, []);

  const filtered = useMemo(() => rows.filter((r) => (r.kind === "track" ? showTrack : showIdentify)), [rows, showTrack, showIdentify]);

  if (!open) return null;

  return (
    <div ref={panelRef} className="fixed bottom-4 right-4 z-[1000] w-[min(420px,calc(100vw-2rem))] rounded-lg border bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:bg-background/95">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="font-semibold">Events (live)</div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showTrack} onChange={(e) => setShowTrack(e.target.checked)} /> track</label>
          <label className="inline-flex items-center gap-1"><input type="checkbox" checked={showIdentify} onChange={(e) => setShowIdentify(e.target.checked)} /> identify</label>
          <Button size="sm" variant="ghost" onClick={() => setRows([])}>Clear</Button>
          <Button size="sm" onClick={() => copy(JSON.stringify(rows, null, 2))}>Copy</Button>
          <Button size="sm" variant="secondary" onClick={() => { toggleOverlaySession(false); setOpen(false); }}>Hide</Button>
        </div>
      </div>
      <div className="max-h-80 overflow-auto space-y-2">
        {filtered.length === 0 ? (
          <div className="text-muted-foreground">No events yet. Trigger a click or identify.</div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="rounded border p-2">
              <button
                className="flex w-full items-center justify-between"
                onClick={() => setExpanded((e) => ({ ...e, [r.id]: !e[r.id] }))}
                aria-expanded={!!expanded[r.id]}
              >
                <div className="font-semibold text-left">
                  <span className="mr-2 inline-block rounded bg-muted px-1 py-0.5 text-[10px] uppercase">{r.kind}</span>
                  {r.name}
                </div>
                <div className="text-[10px] text-muted-foreground">{new Date(r.ts).toLocaleTimeString()}</div>
              </button>
              {expanded[r.id] ? (
                <pre className="mt-1 overflow-auto whitespace-pre-wrap break-words text-[11px]">{JSON.stringify(r.payload, null, 2)}</pre>
              ) : null}
            </div>
          ))
        )}
      </div>
      <div className="mt-2 text-[10px] text-muted-foreground">Toggle with Ctrl/⌘+J • Persists this session • ?debug=events to auto-open</div>
    </div>
  );
}

function copy(text: string) {
  try { navigator.clipboard.writeText(text); } catch {}
}
