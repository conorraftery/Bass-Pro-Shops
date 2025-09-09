declare global { interface Window { analytics: any; __voyageAnalyticsPatched?: boolean } }

export type VoyageEvent =
  | { kind: "track"; event: string; properties?: Record<string, any> | undefined }
  | { kind: "identify"; userId: string; traits?: Record<string, any> | undefined; isAnonymous?: boolean; traitsOnly?: boolean };

function dispatch(evt: VoyageEvent) {
  try {
    window.dispatchEvent(new CustomEvent("voyage:analytics", { detail: { ...evt, ts: Date.now() } }));
  } catch {}
}

export function instrumentAnalytics() {
  if (typeof window === "undefined") return;
  const a = window.analytics;
  if (!a) return;
  try {
    // Patch once
    if (!window.__voyageAnalyticsPatched) {
      const origTrack = a.track?.bind(a);
      const origIdentify = a.identify?.bind(a);
      if (origTrack) {
        a.track = function (...args: any[]) {
          try {
            const [event, props] = args as [string, any];
            dispatch({ kind: "track", event, properties: props });
          } catch {}
          return origTrack(...args);
        };
      }
      if (origIdentify) {
        a.identify = function (...args: any[]) {
          try {
            let userId: string | undefined;
            let traits: any;
            const traitsOnly = !(typeof args[0] === "string" || typeof args[0] === "number");
            if (!traitsOnly) {
              userId = String(args[0]);
              traits = args[1];
            } else {
              traits = args[0];
            }
            const user = a.user?.();
            const anon = user?.anonymousId?.();
            const currentId = user?.id?.();
            if (traitsOnly) {
              userId = String(anon || "anonymous");
            } else if (!userId) {
              userId = String(currentId || anon || "anonymous");
            }
            const isAnonymous = traitsOnly ? true : !currentId;
            dispatch({ kind: "identify", userId, traits, isAnonymous, traitsOnly });
          } catch {}
          return origIdentify(...args);
        };
      }
      window.__voyageAnalyticsPatched = true;
    }

    // Emit initial anonymous identity once; also hook analytics.ready
    const anyWin = window as any;
    const emit = () => {
      const user = a.user?.();
      const id = user?.id?.();
      const anon = user?.anonymousId?.();
      const traits = user?.traits?.();
      const sid = (() => { try { return sessionStorage.getItem("voyage_session_id"); } catch { return null; } })();
      const last = (() => { try { return sessionStorage.getItem("voyage_last_subscribed_session"); } catch { return null; } })();
      const subscribedThisLoad = !!sid && last === sid;
      const chosen = subscribedThisLoad ? (id || anon || "anonymous") : (anon || "anonymous");
      const isAnonymous = chosen === anon || !subscribedThisLoad;
      if (chosen && !anyWin.__voyageInitialIdentityEmitted) {
        dispatch({ kind: "identify", userId: String(chosen), traits: subscribedThisLoad ? traits : undefined, isAnonymous });
        anyWin.__voyageInitialIdentityEmitted = true;
      }
    };

    if (!anyWin.__voyageReadyIdentityRegistered && typeof a.ready === "function") {
      try { a.ready(() => emit()); anyWin.__voyageReadyIdentityRegistered = true; } catch {}
    }

    emit();
  } catch {}
}

export function shouldEnableOverlay() {
  try {
    const url = new URL(window.location.href);
    const q = url.searchParams.get("debug");
    const fromQuery = q === "events";
    const fromSession = sessionStorage.getItem("voyage_debug_events") === "1";
    return fromQuery || fromSession;
  } catch {
    return false;
  }
}

export function toggleOverlaySession(enable?: boolean) {
  const current = shouldEnableOverlay();
  const next = enable ?? !current;
  try {
    sessionStorage.setItem("voyage_debug_events", next ? "1" : "0");
  } catch {}
  return next;
}
