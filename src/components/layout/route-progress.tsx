"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Hides the bar if a navigation is cancelled or fails. */
const GIVE_UP_MS = 12_000;

/** True when the click will open another page of this site in the same tab. */
function leavesPage(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (!(event.target instanceof Element)) return false;
  const link = event.target.closest("a");
  if (!link?.href || link.hasAttribute("download") || (link.target && link.target !== "_self")) return false;
  // A button inside a link (such as a save heart) handles its own click.
  const button = event.target.closest("button");
  if (button && link.contains(button)) return false;
  const url = new URL(link.href, location.href);
  return url.origin === location.origin && url.pathname !== location.pathname;
}

/**
 * Slim bar at the top of the window. It sweeps across once on load and reload
 * (CSS only), and creeps forward from the click until the next page is ready.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState<string | null>(null);
  const loading = from !== null && from === pathname;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (leavesPage(event)) setFrom(location.pathname);
    };
    // Capture phase: next/link cancels the default action before it bubbles here.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (from === null) return;
    const timer = setTimeout(() => setFrom(null), loading ? GIVE_UP_MS : 600);
    return () => clearTimeout(timer);
  }, [from, loading]);

  return <div key={loading ? "loading" : pathname} aria-hidden className={`route-progress ${loading ? "route-progress-loading" : "route-progress-done"}`} />;
}
