/**
 * Re-mounts on every navigation, so this CSS fade replays between routes.
 * (Pure CSS: nothing waits on JavaScript, so it never delays first paint.)
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="fade-in" style={{ "--d": "0ms", animationDuration: "0.45s" } as React.CSSProperties}>{children}</div>;
}
