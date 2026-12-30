import { useEffect, useState } from "react";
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

  const bookingNotices = bookings.filter(({ id }) => id.startsWith("SKY-DEMO-")).map((booking): Notice => ({
    id: booking.id,
    title: "Demo booking saved",
    detail: `${findBookingVehicle(booking.car)?.name ?? "Rental car"} · ${dateLabel(booking.pickup)}`,
    icon: "calendar",
  }));
  const updates = [...bookingNotices, ...sampleNotices].filter(({ id }) => !cleared.includes(id));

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
    <section className="notification-content" aria-label="Rental updates" aria-live="polite">
      {!ready ? <p className="state-copy">Loading notifications…</p> :
        updates.length ? <ul className="notification-list">{updates.map(({ id, icon, title, detail }) => <li key={id} className="notification-item">
          <span className="row-icon"><Icon name={icon} /></span>
          <div>
            <h2>{title}</h2>
            <p>{id.startsWith("sample-") && "Sample · "}{detail}</p>
          </div>
        </li>)}</ul> : <Empty title="No notifications">New booking updates will appear here.</Empty>}
    </section>
  </>;
}
