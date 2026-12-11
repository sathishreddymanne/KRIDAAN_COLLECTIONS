"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { toast } from "@/lib/toast";

/**
 * Cart stored in localStorage (kept under the old wishlist key so saved items carry over) – no login required.
 * Stores stable product IDs only, so prices/names always come from the
 * latest catalogue and removed products can be detected gracefully.
 */
const STORAGE_KEY = "kridaan:wishlist:v1";

export interface WishlistEntry {
  id: string;
  addedAt: number;
}

const EMPTY: WishlistEntry[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedValue: WishlistEntry[] = EMPTY;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage disabled (private mode etc.)
  }
}

function getSnapshot(): WishlistEntry[] {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedValue = Array.isArray(parsed)
      ? parsed.filter(
          (e): e is WishlistEntry => !!e && typeof e === "object" && typeof (e as WishlistEntry).id === "string",
        )
      : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function getServerSnapshot(): WishlistEntry[] {
  return EMPTY;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) listener();
  };
  window.addEventListener("storage", onStorage); // sync across tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(entries: WishlistEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    toast("Your browser blocked saving the cart.");
  }
  emit();
}

export function useWishlist() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ids = useMemo(() => new Set(items.map((i) => i.id)), [items]);

  const has = useCallback((id: string) => ids.has(id), [ids]);

  const remove = useCallback((id: string) => {
    write(getSnapshot().filter((e) => e.id !== id));
  }, []);

  const add = useCallback((id: string) => {
    const current = getSnapshot();
    if (current.some((e) => e.id === id)) return;
    write([{ id, addedAt: Date.now() }, ...current]);
  }, []);

  const toggle = useCallback(
    (id: string, name?: string) => {
      if (getSnapshot().some((e) => e.id === id)) {
        remove(id);
        toast(name ? `Removed “${name}” from cart` : "Removed from cart");
      } else {
        add(id);
        toast(name ? `Added “${name}” to cart` : "Added to cart", { href: "/cart", action: "View cart" });
      }
    },
    [add, remove],
  );

  const clear = useCallback(() => write([]), []);

  return { items, ids, count: items.length, has, add, remove, toggle, clear };
}

/** true after hydration – lets client-only views avoid flashing an empty state. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
function noopSubscribe() {
  return () => {};
}
