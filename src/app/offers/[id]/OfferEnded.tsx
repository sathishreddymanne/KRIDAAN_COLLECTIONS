"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { isVisible } from "@/lib/schedule";

const noop = () => () => {};

/** Shows its children only when the offer is outside its dates (the opposite of ScheduleGate). */
export function OfferEnded({ start, end, hide, children }: { start: string | null; end: string | null; hide: boolean; children: ReactNode }) {
  const client = useSyncExternalStore(noop, () => true, () => false);
  if (!client || isVisible(start, end, hide)) return null;
  return children;
}
