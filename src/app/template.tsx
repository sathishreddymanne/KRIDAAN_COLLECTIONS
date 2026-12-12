/**
 * Re-mounts on every route change. A light CSS fade-in only – the new page is shown
 * immediately (no View Transition snapshot, which made every page switch wait 1–2 s).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
