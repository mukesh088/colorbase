/** GA4 events for palette pages. Parameters never contain personal data. */
export type AnalyticsEvent =
  | "palette_view"
  | "copy_hex"
  | "copy_all_colors"
  | "download_palette"
  | "download_wallpaper"
  | "save_favorite"
  | "open_palette_generator"
  | "check_contrast"
  | "related_palette_click"
  | "pinterest_save";

export type AnalyticsParams = {
  palette_slug?: string;
  palette_category?: string;
  color_hex?: string;
  download_format?: string;
};

type Gtag = (command: "event", name: AnalyticsEvent, params: AnalyticsParams) => void;

const RETRY_MS = 1000;
const MAX_RETRIES = 15;

/**
 * Sends an event through the site's existing gtag. Consent mode is configured
 * in google-analytics.tsx, so this never loads anything itself. gtag loads when
 * the page is idle; events fired earlier wait for it, then are dropped.
 */
export function track(name: AnalyticsEvent, params: AnalyticsParams = {}, attempt = 0) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag === "function") gtag("event", name, params);
  else if (attempt < MAX_RETRIES) window.setTimeout(() => track(name, params, attempt + 1), RETRY_MS);
}
