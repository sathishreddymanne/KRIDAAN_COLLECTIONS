/** Start/end dates are "YYYY-MM-DD" (both days included), compared with the visitor's local date. */
export function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type ScheduleState = "always" | "upcoming" | "active" | "expired";

export function scheduleState(start: string | null | undefined, end: string | null | undefined, today = todayLocal()): ScheduleState {
  if (!start && !end) return "always";
  if (start && today < start) return "upcoming";
  if (end && today > end) return "expired";
  return "active";
}

/** true when an item with these dates should be shown today */
export function isVisible(start: string | null | undefined, end: string | null | undefined, hideWhenExpired = true, today?: string) {
  const s = scheduleState(start, end, today);
  return s === "always" || s === "active" || (s === "expired" && !hideWhenExpired);
}
