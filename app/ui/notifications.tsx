import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { dateLabel, findBookingVehicle, readClearedNotifications, saveLocal, storageKeys, type Booking } from "./data";
import { Empty, SecondaryPageHeader } from "./design";
import { Icon, type IconName } from "./icons";

type Notice = { id: string; title: string; detail: string; icon: IconName };

const sampleNotices: readonly Notice[] = [
  { id: "sample-booking-request", title: "Booking request received", detail: "Z Car Rental received your Hyundai Tucson request.", icon: "calendar" },
  { id: "sample-booking-approved", title: "Booking approved", detail: "David’s Car confirmed your Innova Silver reservation.", icon: "check" },
  { id: "sample-pickup-reminder", title: "Pickup reminder", detail: "Your Toyota Hiace pickup is tomorrow at 9:00 AM in Alejandra Navarro.", icon: "clock" },
  { id: "sample-pickup-location", title: "Pickup location updated", detail: "Meet your rental partner at the arrivals pickup area in Buhangin.", icon: "pin" },
  { id: "sample-rental-active", title: "Rental started", detail: "Your Ford Ranger rental is now active.", icon: "car" },
  { id: "sample-return-reminder", title: "Return reminder", detail: "Please return the Toyota Vios GR-S by 5:00 PM tomorrow.", icon: "clock" },
  { id: "sample-return-confirmed", title: "Vehicle return confirmed", detail: "David’s Car confirmed the return of your Mitsubishi Space Star.", icon: "check" },
  { id: "sample-booking-cancelled", title: "Booking cancelled", detail: "Your Hyundai Tucson reservation was cancelled.", icon: "cancel" },
  { id: "sample-car-available", title: "Car available again", detail: "An Innova Silver is available to rent in Buhangin.", icon: "car" },
  { id: "sample-feedback", title: "How was your rental?", detail: "Share feedback about your recent trip with Z Car Rental.", icon: "star" },
];

const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long" });
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const calendarDate = new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "2-digit", day: "2-digit" });

function dayAtOffset(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days).getTime();
}

function NotificationRow({ notice, onClear }: { notice: Notice; onClear: (id: string) => void }) {
  const { id, icon, title, detail } = notice;
  const clearButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ pointer: number; x: number; y: number; limit: number; distance: number; active: boolean } | null>(null);
  const [distance, setDistance] = useState(0);
  const [dragging, setDragging] = useState(false);

  function start(event: PointerEvent<HTMLElement>) {
    const button = clearButton.current;
    if (!event.isPrimary || event.button !== 0 || !button) return;
    const limit = button.offsetWidth + parseFloat(getComputedStyle(button).marginInlineStart);
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, limit, distance: 0, active: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const left = gesture.x - event.clientX;
    const vertical = Math.abs(gesture.y - event.clientY);
    if (!gesture.active) {
      if (Math.max(Math.abs(left), vertical) < 8) return;
      if (left <= vertical) {
        drag.current = null;
        return;
      }
      gesture.active = true;
      setDragging(true);
    }
    gesture.distance = Math.max(0, Math.min(left, gesture.limit));
    setDistance(gesture.distance);
  }

  function end(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    setDistance(0);
    setDragging(false);
    if (event.type === "pointerup" && gesture.distance === gesture.limit && gesture.x - event.clientX >= gesture.limit) onClear(id);
  }

  return <li className="notification-row" data-dragging={dragging || undefined} data-revealing={distance > 0 || undefined}
    style={{ "--notification-offset": `${-distance}px` } as CSSProperties}>
    <button ref={clearButton} className="notification-clear" type="button" aria-label={`Clear ${title}`} onClick={() => onClear(id)}>
      <Icon name="close" />Clear
    </button>
    <article className="notification-item" onPointerDown={start} onPointerMove={move} onPointerUp={end}
      onPointerCancel={end} onLostPointerCapture={end}>
      <span className="row-icon notification-icon" data-icon={icon}><Icon name={icon} /></span>
      <div>
        <h2>{title}</h2>
        <p>{id.startsWith("sample-") && "Sample · "}{detail}</p>
      </div>
    </article>
  </li>;
}

export function Notifications({ bookings, ready }: { bookings: Booking[]; ready: boolean }) {
  const [cleared, setCleared] = useState<string[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    function updateCleared() {
      setCleared(readClearedNotifications());
    }

    updateCleared();
    window.addEventListener("storage", updateCleared);
    return () => window.removeEventListener("storage", updateCleared);
  }, []);

  const bookingNotices = bookings.filter(({ id }) => id.startsWith("SKY-DEMO-")).map((booking) => ({
    id: booking.id,
    title: "Demo booking saved",
    detail: `${findBookingVehicle(booking.car)?.name ?? "Rental car"} · ${dateLabel(booking.pickup)}`,
    icon: "calendar" as const,
    created: typeof booking.created === "string" ? Date.parse(booking.created) : NaN,
  }));
  const now = new Date();
  const today = dayAtOffset(now, 0);
  const yesterday = dayAtOffset(now, 1);
  const samples = sampleNotices.map((notice, index) => ({ ...notice, created: index < 4 ? today : index < 8 ? yesterday : dayAtOffset(now, 2) }));
  const updates = [...bookingNotices, ...samples].filter(({ id }) => !cleared.includes(id));
  const groups = new Map<number, Notice[]>();
  for (const notice of updates) {
    const day = Number.isFinite(notice.created) ? dayAtOffset(new Date(notice.created), 0) : -1;
    const group = groups.get(day) ?? [];
    group.push(notice);
    groups.set(day, group);
  }

  function clearNotices(ids: string[]) {
    const dismissed = readClearedNotifications(cleared);
    const next = [...new Set([...dismissed, ...ids])];
    if (!saveLocal(storageKeys.clearedNotifications, JSON.stringify(next))) {
      setError(true);
      return;
    }
    setError(false);
    setCleared(next);
  }

  return <>
    <SecondaryPageHeader title="Notifications" />
    <div className="notification-actions">
      <button className="secondary-action" type="button" onClick={() => clearNotices(updates.map(({ id }) => id))} disabled={!ready || updates.length === 0}>
        <Icon name="close" />Clear all
      </button>
    </div>
    {error && <p className="form-error" role="alert">Couldn’t clear notifications. Try again.</p>}
    <section className="notification-content" aria-label="Rental updates" aria-live="polite">
      {!ready ? <p className="state-copy">Loading notifications…</p> :
        updates.length ? [...groups].sort(([a], [b]) => b - a).map(([day, notices]) => {
          const date = day === -1 ? null : fullDate.format(day);
          const label = day === today ? "Today" : day === yesterday ? "Yesterday" :
            date ? weekday.format(day) : "Date unavailable";
          return <details className="notification-group" key={day} open>
            <summary>
              <Icon name="right" />
              <span className="notification-group-date">
                <strong>{label}</strong>
                {date && <time dateTime={calendarDate.format(day)}>{date}</time>}
              </span>
              <span className="notification-count" aria-label={`${notices.length} notifications`}>{notices.length}</span>
            </summary>
            <ul className="notification-list">{notices.map((notice) => <NotificationRow key={notice.id} notice={notice} onClear={(id) => clearNotices([id])} />)}</ul>
          </details>;
        }) : <Empty title="No notifications">New booking updates will appear here.</Empty>}
    </section>
  </>;
}
