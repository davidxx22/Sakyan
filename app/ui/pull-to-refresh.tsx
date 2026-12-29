import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./icons";

const releaseDistance = 56;
const maxDistance = 92;

export function PullToRefresh({ children, onRefresh }: { children: ReactNode; onRefresh: () => Promise<void> }) {
  const surface = useRef<HTMLDivElement>(null);
  const refresh = useRef(onRefresh);
  const [distance, setDistance] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { refresh.current = onRefresh; }, [onRefresh]);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const content = element.closest("main");
    let gesture: { x: number; y: number; distance: number; dragging: boolean } | null = null;
    let inProgress = false;

    function hasScrolled() {
      return window.scrollY > 0 || (content?.scrollTop ?? 0) > 0;
    }

    function cancel() {
      gesture = null;
      setDragging(false);
      if (!inProgress) setDistance(0);
    }

    function start(event: TouchEvent) {
      if (inProgress || event.touches.length !== 1 || hasScrolled() ||
          (event.target instanceof Element && event.target.closest("dialog, input, textarea, select, [contenteditable]"))) {
        cancel();
        return;
      }
      const { clientX: x, clientY: y } = event.touches[0];
      gesture = { x, y, distance: 0, dragging: false };
    }

    function move(event: TouchEvent) {
      if (!gesture || event.touches.length !== 1) return;
      const point = event.touches[0];
      const down = point.clientY - gesture.y;
      const across = Math.abs(point.clientX - gesture.x);
      if (!gesture.dragging) {
        if (Math.max(Math.abs(down), across) < 8) return;
        if (down <= across || hasScrolled() || !event.cancelable) {
          cancel();
          return;
        }
        gesture.dragging = true;
        setDragging(true);
      }
      if (event.cancelable) event.preventDefault();
      gesture.distance = Math.round(Math.max(0, Math.min(down * .55, maxDistance)));
      setDistance(gesture.distance);
    }

    async function end() {
      const shouldRefresh = (gesture?.distance ?? 0) >= releaseDistance;
      gesture = null;
      setDragging(false);
      if (!shouldRefresh || inProgress) {
        if (!inProgress) setDistance(0);
        return;
      }
      inProgress = true;
      setRefreshing(true);
      setDistance(releaseDistance);
      try {
        await refresh.current();
      } finally {
        inProgress = false;
        setRefreshing(false);
        setDistance(0);
      }
    }

    element.addEventListener("touchstart", start, { passive: true });
    element.addEventListener("touchmove", move, { passive: false });
    element.addEventListener("touchend", end, { passive: true });
    element.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      element.removeEventListener("touchstart", start);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("touchend", end);
      element.removeEventListener("touchcancel", cancel);
    };
  }, []);

  const style = { "--pull-distance": `${distance}px`, "--pull-opacity": Math.min(1, distance / 32) } as CSSProperties;
  return <div className="pull-refresh" ref={surface} style={style}
    data-dragging={dragging || undefined} data-ready={distance >= releaseDistance || undefined}
    data-refreshing={refreshing || undefined}>
    <div className="pull-refresh-indicator" aria-hidden="true"><Icon name={refreshing ? "refresh" : "down"} /></div>
    <span className="clip-label" role="status">{refreshing ? "Checking for updates…" : ""}</span>
    <div className="pull-refresh-page">{children}</div>
  </div>;
}
