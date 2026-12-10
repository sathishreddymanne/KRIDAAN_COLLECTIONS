"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Lotus } from "@/components/ui/Lotus";
import { isVisible } from "@/lib/schedule";

export interface TickerMessage {
  id: string;
  text: string;
  href: string;
  start: string | null;
  end: string | null;
  hideWhenExpired?: boolean;
}

const noop = () => () => {};

/** Shows one message at a time and fades to the next every few seconds. */
export function AnnouncementTicker({ messages, seconds }: { messages: TickerMessage[]; seconds: number }) {
  const client = useSyncExternalStore(noop, () => true, () => false);
  // undated messages render on the server; dated ones once the visitor's date is known
  const shown = messages.filter((m) => !(m.start || m.end) || (client && isVisible(m.start, m.end, m.hideWhenExpired ?? true)));
  const [i, setI] = useState(0);
  useEffect(() => {
    if (shown.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => x + 1), seconds * 1000);
    return () => clearInterval(t);
  }, [shown.length, seconds]);
  if (!shown.length) return <p className="h-8" aria-hidden="true" />;
  const m = shown[i % shown.length];
  const body = (
    <>
      <Lotus className="h-3 w-auto shrink-0" />
      <span key={m.id} className="animate-fade-up truncate">{m.text}</span>
      <Lotus className="hidden h-3 w-auto shrink-0 sm:block" />
    </>
  );
  const cls = "container-page flex h-8 items-center justify-center gap-2 text-center text-[0.78rem] font-medium tracking-wide sm:text-[0.82rem]";
  return (
    <div aria-live="polite">
      {m.href ? (
        <Link href={m.href} className={`${cls} hover:underline`}>
          {body}
        </Link>
      ) : (
        <p className={cls}>{body}</p>
      )}
    </div>
  );
}
