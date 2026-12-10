"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { TOAST_EVENT, type ToastDetail } from "@/lib/toast";

export function Toaster() {
  const [toast, setToast] = useState<(ToastDetail & { key: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastDetail>).detail;
      setToast({ ...detail, key: Date.now() });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 2800);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 md:bottom-8"
    >
      {toast && (
        <div
          key={toast.key}
          className="ui-toast pointer-events-auto flex max-w-md animate-toast items-center gap-3 rounded-full bg-maroon-900 py-2.5 pl-3 pr-4 text-sm text-ivory shadow-lift"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold-500 text-maroon-950">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
          <span className="line-clamp-2">{toast.message}</span>
          {toast.href && (
            <Link href={toast.href} className="ml-1 shrink-0 font-semibold text-gold-300 underline-offset-2 hover:underline">
              {toast.action ?? "View"}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
