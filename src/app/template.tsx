import { ViewTransition } from "react";

/**
 * Re-mounts on every route change, so each page gets a soft fade/rise when you
 * navigate (Home → Shop → Product …). Filter/sort changes on the same page don't
 * re-mount it, so they don't animate. Browsers without View Transitions just swap instantly.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
