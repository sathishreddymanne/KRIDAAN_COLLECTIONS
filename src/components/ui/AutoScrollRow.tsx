"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/format";

/** pixels per second – slow enough to read the names */
const SPEED = 22;
/** how long it stays still after the shopper touches it */
const PAUSE_MS = 4000;

/**
 * A horizontal row that drifts slowly on its own (looping), so shoppers notice
 * there is more to see. Touching, scrolling or hovering stops it; it starts
 * again a few seconds later. Only moves when the items don't all fit.
 */
export function AutoScrollRow({ children, className, listClassName, label }: { children: ReactNode; className?: string; listClassName?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLUListElement>(null);
  const [loop, setLoop] = useState(false);

  // decide whether to move: only if the row overflows and motion is allowed
  useEffect(() => {
    const el = ref.current;
    const first = firstRef.current;
    if (!el || !first) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const check = () => setLoop(!reduce.matches && first.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    const first = firstRef.current;
    if (!loop || !el || !first) return;
    let pausedUntil = 0;
    let pos = el.scrollLeft;
    let last = performance.now();
    let frame = 0;
    let hovering = false;

    const pause = () => {
      pausedUntil = performance.now() + PAUSE_MS;
    };
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!hovering && now >= pausedUntil) {
        // continue from wherever the shopper left it
        if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
        pos += (SPEED * dt) / 1000;
        // the list is shown twice: jump back by one copy for an endless loop
        const copy = first.offsetWidth + parseFloat(getComputedStyle(el.firstElementChild as Element).columnGap || "0");
        if (pos >= copy) pos -= copy;
        el.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const enter = () => (hovering = true);
    const leave = () => {
      hovering = false;
      pause();
    };
    const opts = { passive: true } as const;
    el.addEventListener("pointerdown", pause, opts);
    el.addEventListener("touchstart", pause, opts);
    el.addEventListener("touchmove", pause, opts);
    el.addEventListener("wheel", pause, opts);
    el.addEventListener("focusin", pause);
    el.addEventListener("mouseenter", enter);
    el.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("touchmove", pause);
      el.removeEventListener("wheel", pause);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("mouseenter", enter);
      el.removeEventListener("mouseleave", leave);
    };
  }, [loop]);

  return (
    <div ref={ref} className={cn("no-scrollbar overflow-x-auto", className)}>
      <div className={cn("mx-auto flex w-max", listClassName)}>
        <ul ref={firstRef} aria-label={label} className={cn("flex", listClassName)}>
          {children}
        </ul>
        {loop && (
          // second copy for the endless loop – hidden from screen readers and keyboard
          <ul aria-hidden="true" inert className={cn("flex", listClassName)}>
            {children}
          </ul>
        )}
      </div>
    </div>
  );
}
