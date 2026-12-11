"use client";

import { useEffect } from "react";

/** how far (px) the page must move before the bars react – ignores tiny jitters */
const THRESHOLD = 10;
/** near the top of the page the bars are always shown */
const TOP_ZONE = 80;

/**
 * Marks <html data-scroll="down|up"> so the header and the sticky filter bars can
 * slide away while shoppers scroll down through products and come back as soon
 * as they scroll up. Sticky bars marked [data-autohide] also get [data-stuck]
 * while they are pinned under the header (only then do they slide away).
 */
export function ScrollDirection() {
  useEffect(() => {
    const root = document.documentElement;
    let anchorY = window.scrollY;

    const update = () => {
      const y = window.scrollY;
      let dir = root.dataset.scroll ?? "up";
      if (y < TOP_ZONE) {
        dir = "up";
        anchorY = y;
      } else if (y - anchorY > THRESHOLD) {
        dir = "down";
        anchorY = y;
      } else if (anchorY - y > THRESHOLD) {
        dir = "up";
        anchorY = y;
      }
      if (root.dataset.scroll !== dir) root.dataset.scroll = dir;

      document.querySelectorAll<HTMLElement>("[data-autohide]").forEach((el) => {
        // pinned = sitting at (or above) its sticky "top" position
        const top = parseFloat(getComputedStyle(el).top) || 0;
        const stuck = el.getBoundingClientRect().top <= top + 1;
        if (stuck) el.dataset.stuck = "";
        else delete el.dataset.stuck;
      });
    };
    // scroll events already arrive at most once per frame; the work here is tiny
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      delete root.dataset.scroll;
    };
  }, []);
  return null;
}
