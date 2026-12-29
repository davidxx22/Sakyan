import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { routes, type Screen } from "./data";
import { Icon } from "./icons";

const tabs = Object.entries(routes);
const floatingNavigation = "(max-width: 720px)";
const reducedMotion = "(prefers-reduced-motion: reduce)";
const settleTime = 220;

type Gesture = { id: number; x: number; y: number; dragging: boolean };

function tabPosition(bar: HTMLElement, x: number) {
  const { left, width } = bar.getBoundingClientRect();
  const position = (x - left) / (width / tabs.length) - 0.5;
  return Math.max(0, Math.min(tabs.length - 1, position));
}

export function Navigation({ screen }: { screen: Exclude<Screen, "notifications"> }) {
  const activeIndex = tabs.findIndex(([id]) => id === screen);
  const [preview, setPreview] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const ignoreClick = useRef(false);
  const navigationTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    function resetOnRestore(event: PageTransitionEvent) {
      if (!event.persisted) return;
      gesture.current = null;
      ignoreClick.current = false;
      setPreview(null);
      setDragging(false);
    }

    window.addEventListener("pageshow", resetOnRestore);
    return () => {
      window.clearTimeout(navigationTimer.current);
      window.removeEventListener("pageshow", resetOnRestore);
    };
  }, []);

  function selectTab(index: number) {
    window.clearTimeout(navigationTimer.current);
    setPreview(index === activeIndex ? null : index);
    if (index === activeIndex) return;

    const { href } = tabs[index][1];
    if (window.matchMedia(reducedMotion).matches) {
      window.location.assign(href);
      return;
    }
    navigationTimer.current = window.setTimeout(() => window.location.assign(href), settleTime);
  }

  function startGesture(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || !window.matchMedia(floatingNavigation).matches) return;
    window.clearTimeout(navigationTimer.current);
    setPreview(null);
    ignoreClick.current = false;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  }

  function moveGesture(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (current?.id !== event.pointerId) return;
    if ((event.buttons & 1) === 0) {
      cancelGesture(event);
      return;
    }
    if (!current.dragging) {
      const x = Math.abs(event.clientX - current.x);
      const y = Math.abs(event.clientY - current.y);
      if (y > 8 && y > x) {
        gesture.current = null;
        return;
      }
      if (x < 8 || x <= y) return;

      event.currentTarget.setPointerCapture(event.pointerId);
      current.dragging = true;
      setDragging(true);
    }
    setPreview(tabPosition(event.currentTarget, event.clientX));
  }

  function finishGesture(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (current?.id !== event.pointerId) return;
    gesture.current = null;
    if (!current.dragging) return;

    ignoreClick.current = true;
    setDragging(false);
    selectTab(Math.round(tabPosition(event.currentTarget, event.clientX)));
  }

  function cancelGesture(event: PointerEvent<HTMLElement>) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    setDragging(false);
    setPreview(null);
  }

  function followLink(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (ignoreClick.current && event.detail > 0) {
      event.preventDefault();
      ignoreClick.current = false;
      return;
    }
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (index === activeIndex || !window.matchMedia(floatingNavigation).matches || window.matchMedia(reducedMotion).matches) return;

    event.preventDefault();
    selectTab(index);
  }

  const position = preview ?? activeIndex;

  return <aside className="navigation" aria-label="Sakyan">
    <nav className="nav-list" aria-label="Main navigation"
      style={{ "--nav-position": position } as CSSProperties}
      data-dragging={dragging || undefined}
      data-preview={preview !== null || undefined}
      onPointerDown={startGesture}
      onPointerMove={moveGesture}
      onPointerUp={finishGesture}
      onPointerCancel={cancelGesture}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) cancelGesture(event);
      }}>
      <span className="nav-highlight" aria-hidden="true" />
      {tabs.map(([id, { label, icon, href }], index) =>
        <a className="nav-link" key={id} href={href} aria-current={screen === id ? "page" : undefined}
          data-previewed={(preview !== null && index === Math.round(position)) || undefined}
          onClick={(event) => followLink(event, index)}
          onDragStart={(event) => {
            if (gesture.current) event.preventDefault();
          }}>
          <Icon name={icon} /><span>{label}</span>
        </a>)}
    </nav>
  </aside>;
}
