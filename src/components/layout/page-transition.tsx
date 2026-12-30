import type { ReactNode } from "react";

/**
 * Fades a page in on first load, reload and in-app navigation. CSS only, so the
 * server-rendered content appears even when JavaScript is slow or blocked.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
