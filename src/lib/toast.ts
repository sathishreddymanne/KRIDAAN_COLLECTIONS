export interface ToastOptions {
  href?: string;
  action?: string;
}
export interface ToastDetail extends ToastOptions {
  message: string;
}

export const TOAST_EVENT = "kridaan:toast";

/** Fire a small toast notification (rendered by <Toaster/> in the root layout). */
export function toast(message: string, options: ToastOptions = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { message, ...options } }));
}
