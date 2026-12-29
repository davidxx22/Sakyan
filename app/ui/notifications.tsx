import { useEffect, useState } from "react";
import { dateLabel, findBookingVehicle, readClearedNotifications, saveLocal, storageKeys, type Booking } from "./data";
import { Empty, SecondaryPageHeader } from "./design";
import { Icon } from "./icons";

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

  const updates = bookings.filter((booking) => booking.id.startsWith("SKY-DEMO-") && !cleared.includes(booking.id));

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
    <SecondaryPageHeader title="Notifications" />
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
