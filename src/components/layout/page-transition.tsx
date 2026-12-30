"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Set after the first page has loaded, so only in-app navigation fades. */
let hasNavigated = false;

/**
 * Short fade when moving between pages. The first load is never hidden, which
 * keeps server-rendered content and LCP unaffected.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const [animate] = useState(() => hasNavigated);
  useEffect(() => {
    hasNavigated = true;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
