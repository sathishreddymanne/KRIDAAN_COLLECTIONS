"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { isVisible } from "@/lib/schedule";

const noop = () => () => {};

/**
 * Shows dated content (offers, announcements, banners) only between its start and end dates.
 * The site is static, so the date is checked in the visitor's browser – an offer disappears
 * on its end date without rebuilding the website. Undated content renders straight away.
 */
export function ScheduleGate({
  start,
  end,
  hideWhenExpired = true,
  children,
}: {
  start?: string | null;
  end?: string | null;
  hideWhenExpired?: boolean;
  children: ReactNode;
}) {
  const dated = Boolean(start || end);
  const client = useSyncExternalStore(noop, () => true, () => false);
  if (!dated) return children;
  if (!client) return null;
  return isVisible(start, end, hideWhenExpired) ? children : null;
}
