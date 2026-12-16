export type AnalyticsEvent = {
  name: string;
  props?: Record<string, string | number | boolean | undefined>;
};

const ANALYTICS_URL = import.meta.env.VITE_ANALYTICS_URL as string | undefined;
const IGNORE_KEY = "portfolio:ignore_analytics";

export function isAnalyticsIgnored() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("ignore_me") === "1") localStorage.setItem(IGNORE_KEY, "1");
    if (params.get("ignore_me") === "0") localStorage.removeItem(IGNORE_KEY);
    return localStorage.getItem(IGNORE_KEY) === "1";
  } catch {
    return false;
  }
}

function getUtmParams() {
  const params = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
  const utm: Record<string, string> = {};
  for (const key of keys) {
    const value = params.get(key);
    if (value) utm[key] = value;
  }
  return utm;
}

export function getAttribution() {
  return {
    referrer: document.referrer || undefined,
    landing_page: window.location.pathname + window.location.search,
    ...getUtmParams(),
  };
}

export async function trackEvent({ name, props = {} }: AnalyticsEvent) {
  if (isAnalyticsIgnored()) return;
  const payload = {
    name,
    props: { ...getAttribution(), ...props, timestamp: new Date().toISOString() },
  };
  if (import.meta.env.DEV) console.info("[analytics]", payload);
  if (!ANALYTICS_URL) return;
  try {
    await fetch(ANALYTICS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // never block UI
  }
}

export const trackPageView = () => trackEvent({ name: "page_view" });
