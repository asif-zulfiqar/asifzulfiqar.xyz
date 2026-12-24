"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { settleScroll } from "./sectionJump";

/**
 * Ends a glide when the page changes. Render it after the page: its effect
 * then runs once Next has scrolled the new page to its place.
 */
export function RouteScroll() {
  const pathname = usePathname();
  useLayoutEffect(() => settleScroll(), [pathname]);
  return null;
}
