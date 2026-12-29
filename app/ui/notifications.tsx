import { useEffect, useState, type MouseEvent } from "react";
import { dateLabel, findBookingVehicle, readClearedNotifications, saveLocal, storageKeys, type Booking } from "./data";
import { Empty } from "./design";
import { Icon } from "./icons";

export function Notifications({ bookings, ready }: { bookings: Booking[]; ready: boolean }) {
  const [backHref, setBackHref] = useState("/");
  const [cleared, setCleared] = useState<string[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    function updateCleared() {
      setCleared(readClearedNotifications());
    }

    if (new URLSearchParams(location.search).get("from") === "profile") setBackHref("/profile/");
    updateCleared();
    window.addEventListener("storage", updateCleared);
    return () => window.removeEventListener("storage", updateCleared);
  }, []);

  const updates = bookings.filter((booking) => booking.id.startsWith("SKY-DEMO-") && !cleared.includes(booking.id));

  function goBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (history.length > 1 && document.referrer === event.currentTarget.href) {
      event.preventDefault();
      history.back();
    }
  }

  function clearAll() {
    const dismissed = readClearedNotifications(cleared);
    const next = [...new Set([...dismissed, ...updates.map(({ id }) => id)])];
    if (!saveLocal(storageKeys.clearedNotifications, JSON.stringify(next))) {
      setError(true);
      return;
    }
    setError(false);
    setCleared(next);
  }

  return <>
    <header className="notification-header">
      <a className="icon-button notification-back" href={backHref} onClick={goBack} aria-label="Back"><Icon name="left" /></a>
      <h1>Notifications</h1>
    </header>
    <div className="notification-actions">
      <button className="secondary-action" type="button" onClick={clearAll} disabled={!ready || updates.length === 0}>
        <Icon name="close" />Clear all
      </button>
    </div>
    {error && <p className="form-error" role="alert">Couldn’t clear notifications. Try again.</p>}
    <section className="notification-content" aria-label="Booking updates" aria-live="polite">
      {!ready ? <p className="state-copy">Loading notifications…</p> :
        updates.length ? <ul className="notification-list">{updates.map((booking) => <li key={booking.id} className="notification-item">
          <span className="row-icon"><Icon name="calendar" /></span>
          <div>
            <h2>Demo booking saved</h2>
            <p>{findBookingVehicle(booking.car)?.name} · {dateLabel(booking.pickup)}</p>
          </div>
        </li>)}</ul> : <Empty title="No notifications">New booking updates will appear here.</Empty>}
    </section>
  </>;
}
