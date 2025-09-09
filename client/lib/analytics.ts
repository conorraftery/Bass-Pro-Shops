declare global { interface Window { analytics: any } }

const a = () => (typeof window !== 'undefined' ? window.analytics : undefined);

export function track(event: string, properties?: Record<string, any>) {
  try {
    const analytics = a();
    if (!analytics) return;
    analytics.track?.(event, properties);
  } catch {}
}

export function identify(userId: string, traits?: Record<string, any>) {
  try {
    const analytics = a();
    if (!analytics) return;
    analytics.identify?.(userId, traits);
  } catch {}
}

export function onAnalyticsReady(cb: () => void) {
  const analytics = a();
  if (!analytics || !analytics.ready) return;
  analytics.ready(cb);
}
