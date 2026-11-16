/**
 * Conversion tracking helper. Sends a GA4 event through gtag when GA4 is
 * loaded directly, or pushes to the GTM dataLayer when Google Tag Manager is
 * used. Does nothing when no analytics ID is configured.
 *
 * Recommended GA4 event names are used where one exists:
 * generate_lead, sign_up, login, select_item.
 */
type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: name, ...params });
    }
  } catch {
    // Analytics must never break the page.
  }
}
