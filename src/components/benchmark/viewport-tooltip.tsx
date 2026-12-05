import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

// Recharts positions against the full canvas, not its visible scroll viewport.
// Mount only while active; callers key by the hovered coordinate to re-arm Escape.
export function ViewportTooltip({
  viewport,
  coordinate,
  children,
}: {
  viewport: RefObject<HTMLDivElement | null>;
  coordinate?: { x?: number; y?: number } | undefined;
  children: ReactNode;
}) {
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };
    const dismissOnMove = () => setDismissed(true);
    document.addEventListener("keydown", dismiss);
    // A static portal must not retain a score for a bar scrolled out of view.
    document.addEventListener("scroll", dismissOnMove, true);
    window.addEventListener("resize", dismissOnMove);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("scroll", dismissOnMove, true);
      window.removeEventListener("resize", dismissOnMove);
    };
  }, []);
  if (dismissed || typeof document === "undefined") return null;
  const element = viewport.current;
  const rect = element?.getBoundingClientRect();
  const x = (rect?.left ?? 0) + (coordinate?.x ?? 0) - (element?.scrollLeft ?? 0);
  const y = (rect?.top ?? 0) + (coordinate?.y ?? 0) - (element?.scrollTop ?? 0);
  const width = Math.min(340, window.innerWidth - 24);
  const left = Math.max(12, Math.min(x + 16, window.innerWidth - width - 12));
  const top = Math.max(12, Math.min(y + 16, window.innerHeight - 380));
  return createPortal(
    <div
      className="chart-tooltip"
      role="tooltip"
      style={{
        position: "fixed",
        left,
        top,
        width,
        zIndex: 80,
        pointerEvents: "none",
        maxHeight: "calc(100dvh - 24px)",
        overflowY: "auto",
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
