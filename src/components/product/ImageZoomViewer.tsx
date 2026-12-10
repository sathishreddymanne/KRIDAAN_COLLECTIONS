"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/format";

interface Props {
  images: string[];
  name: string;
  start: number;
  onClose: (index: number) => void;
}

const MAX = 4;
const ZOOM_STEP = 2.5;
type Pt = { x: number; y: number };

/**
 * Full-screen photo viewer like big shopping apps:
 * pinch or double-tap to zoom, drag to move around, swipe sideways for the next photo,
 * swipe down or tap ✕ to close. Only the photo zooms – never the whole page.
 * Computer: click to zoom in/out at that spot, mouse wheel to zoom, arrows / Esc keys.
 */
export function ImageZoomViewer({ images, name, start, onClose }: Props) {
  const [index, setIndex] = useState(start);
  const [scale, setScale] = useState(1); // mirrored in state only for the buttons/hint
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Pt>());
  const gesture = useRef<{ s: number; x: number; y: number; dist: number; mid: Pt; p0: Pt; moved: boolean; swipe: Pt } | null>(null);
  const lastTap = useRef<{ t: number; p: Pt } | null>(null);
  const count = images.length;

  const apply = useCallback((animate = false) => {
    const el = layer.current;
    if (!el) return;
    const { s, x, y } = view.current;
    el.style.transition = animate ? "transform 220ms ease-out" : "none";
    el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    setScale(s);
  }, []);

  /** keep the zoomed photo inside the screen */
  const clamp = useCallback(() => {
    const box = stage.current?.getBoundingClientRect();
    const v = view.current;
    if (!box) return;
    v.s = Math.min(MAX, Math.max(1, v.s));
    const mx = ((v.s - 1) * box.width) / 2;
    const my = ((v.s - 1) * box.height) / 2;
    v.x = Math.min(mx, Math.max(-mx, v.x));
    v.y = Math.min(my, Math.max(-my, v.y));
  }, []);

  /** point relative to the centre of the stage */
  const local = (p: Pt): Pt => {
    const box = stage.current!.getBoundingClientRect();
    return { x: p.x - box.left - box.width / 2, y: p.y - box.top - box.height / 2 };
  };

  /** zoom to `to`, keeping the spot under `at` (screen coords) in place */
  const zoomAt = useCallback((to: number, at: Pt, animate = true) => {
    const v = view.current;
    const box = stage.current!.getBoundingClientRect();
    const m = { x: at.x - box.left - box.width / 2, y: at.y - box.top - box.height / 2 };
    const cx = (m.x - v.x) / v.s;
    const cy = (m.y - v.y) / v.s;
    v.s = Math.min(MAX, Math.max(1, to));
    v.x = m.x - v.s * cx;
    v.y = m.y - v.s * cy;
    if (v.s === 1) { v.x = 0; v.y = 0; }
    clamp();
    apply(animate);
  }, [apply, clamp]);

  const reset = useCallback(() => { view.current = { s: 1, x: 0, y: 0 }; apply(); }, [apply]);

  const go = useCallback((i: number) => {
    if (i < 0 || i >= count) { reset(); return; }
    setIndex(i);
    view.current = { s: 1, x: 0, y: 0 };
    apply();
  }, [count, apply, reset]);

  const close = useCallback(() => onClose(index), [onClose, index]);

  // lock page scroll, keyboard, focus
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stage.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [close, go, index]);

  // wheel zoom (non-passive so the page itself never zooms/scrolls)
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(view.current.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), { x: e.clientX, y: e.clientY }, false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const begin = () => {
    const pts = [...pointers.current.values()];
    const v = view.current;
    const mid = pts.length > 1 ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0];
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { s: v.s, x: v.x, y: v.y, dist, mid, p0: pts[0], moved: gesture.current?.moved ?? false, swipe: { x: 0, y: 0 } };
  };

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    try { stage.current?.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    if (pointers.current.size === 0) gesture.current = null;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin();
  };

  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];
    const v = view.current;
    if (pts.length > 1) {
      // pinch: scale around the fingers' midpoint, and follow it as it moves
      g.moved = true;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const m0 = local(g.mid);
      const m1 = local(mid);
      const s = Math.min(MAX * 1.2, Math.max(0.8, (g.s * dist) / (g.dist || dist)));
      const cx = (m0.x - g.x) / g.s;
      const cy = (m0.y - g.y) / g.s;
      v.s = s; v.x = m1.x - s * cx; v.y = m1.y - s * cy;
      apply();
      return;
    }
    const dx = pts[0].x - g.p0.x;
    const dy = pts[0].y - g.p0.y;
    if (Math.hypot(dx, dy) > 8) g.moved = true;
    if (v.s > 1.01) {
      // drag the zoomed photo around
      v.x = g.x + dx; v.y = g.y + dy;
      clamp();
      apply();
    } else {
      // not zoomed: follow the finger for swipe-to-next / swipe-down-to-close
      g.swipe = { x: dx, y: dy };
      const el = layer.current;
      if (el) {
        el.style.transition = "none";
        const down = Math.abs(dy) > Math.abs(dx) && dy > 0;
        el.style.transform = down ? `translate3d(0, ${dy}px, 0) scale(${Math.max(0.85, 1 - dy / 1200)})` : `translate3d(${dx}px, 0, 0)`;
        el.style.opacity = down ? String(Math.max(0.4, 1 - dy / 500)) : "1";
      }
    }
  };

  const onUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = { x: e.clientX, y: e.clientY };
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    const v = view.current;
    if (layer.current) layer.current.style.opacity = "1";
    if (pointers.current.size > 0) { begin(); return; } // one finger lifted from a pinch: continue as a drag
    if (!g) return;

    if (g.moved) {
      if (v.s <= 1.01) {
        const { x: dx, y: dy } = g.swipe;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { go(index + (dx < 0 ? 1 : -1)); return; }
        if (dy > 110 && dy > Math.abs(dx)) { close(); return; }
      }
      if (v.s < 1.01) { view.current = { s: 1, x: 0, y: 0 }; apply(true); }
      else { clamp(); apply(true); }
      return;
    }

    // a tap: mouse click zooms in/out; a finger needs a double-tap (like phone photo apps)
    const now = Date.now();
    const dbl = lastTap.current && now - lastTap.current.t < 320 && Math.hypot(p.x - lastTap.current.p.x, p.y - lastTap.current.p.y) < 40;
    if (e.pointerType === "mouse" || dbl) {
      lastTap.current = null;
      zoomAt(v.s > 1.01 ? 1 : ZOOM_STEP, p);
    } else {
      lastTap.current = { t: now, p };
    }
  };

  const zoomed = scale > 1.01;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`${name} – photo ${index + 1} of ${count}`}
    >
      <div className="flex items-center justify-between gap-3 px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <span className="text-sm tabular-nums text-white/80">{index + 1} / {count}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { const b = stage.current!.getBoundingClientRect(); zoomAt(zoomed ? 1 : ZOOM_STEP, { x: b.left + b.width / 2, y: b.top + b.height / 2 }); }} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10" aria-label={zoomed ? "Zoom out" : "Zoom in"}>
            {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div
        ref={stage}
        tabIndex={-1}
        className={cn("relative flex-1 touch-none select-none overflow-hidden outline-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div ref={layer} className="absolute inset-0 will-change-transform" style={{ transformOrigin: "50% 50%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- full-size original for sharp zoom */}
          <img src={images[index]} alt={index === 0 ? name : `${name} – view ${index + 1}`} draggable={false} className="h-full w-full object-contain" />
        </div>

        {count > 1 && index > 0 && (
          <button type="button" onClick={() => go(index - 1)} className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid" aria-label="Previous photo">
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {count > 1 && index < count - 1 && (
          <button type="button" onClick={() => go(index + 1)} className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid" aria-label="Next photo">
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        {count > 1 && (
          <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto">
            {images.map((src, i) => (
              <button key={src + i} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className={cn("relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border-2", i === index ? "border-white" : "border-transparent opacity-60")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" draggable={false} />
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-white/60">{zoomed ? "Drag to look around · double-tap or click to zoom out" : "Pinch, double-tap or click to zoom · swipe down to close"}</p>
      </div>
    </div>,
    document.body,
  );
}
