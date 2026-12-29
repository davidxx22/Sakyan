import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  categories, city, dateLabel, fee, localToday, money, partners, pickupAreas, rentalDays, sorts, vehicles,
  type Booking, type Category, type Filters, type Message, type Sort, type Vehicle,
} from "./data";
import { BookingState, RouteDates, Timeline } from "./account";
import { Empty, IconButton, VehicleMedia } from "./design";
import { Icon } from "./icons";

export function Panel({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    if (element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [title]);

  return <dialog ref={dialog} aria-labelledby="panel-title" onCancel={(event) => { event.preventDefault(); close(); }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) close();
    }}>
    <div className="panel-head">
      <h2 ref={heading} id="panel-title" tabIndex={-1}>{title}</h2>
      <IconButton name="close" label="Close" onClick={close} />
    </div>
    {children}
  </dialog>;
}

export function AreaChoices({ current, onSelect }: { current: string; onSelect: (area: string) => void }) {
  return <>
    <p className="panel-copy">Choose an area to browse pickup locations.</p>
    <div className="panel-stack">
      <button className="choice" type="button" aria-pressed={!current} onClick={() => onSelect("")}><Icon name="pin" />{city}</button>
      {pickupAreas.map((area) =>
        <button key={area} className="choice" type="button" aria-pressed={area === current} onClick={() => onSelect(area)}><Icon name="pin" />{area}</button>)}
    </div>
  </>;
}

export function FiltersForm({ filters, apply, clear }: { filters: Filters; apply: (filters: Filters) => void; clear: () => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    apply({
      ...filters,
      category: data.get("category") as Category,
      area: String(data.get("area") ?? ""),
      sort: data.get("sort") as Sort,
      available: data.has("available"),
    });
  }
  return <form className="panel-form" onSubmit={submit}>
    <label>Category<select name="category" defaultValue={filters.category}>
      {categories.map(({ label, value }) => <option key={label} value={value}>{label}</option>)}
    </select></label>
    <label>Pickup area<select name="area" defaultValue={filters.area}>
      <option value="">All pickup areas</option>
      {pickupAreas.map((area) => <option key={area}>{area}</option>)}
    </select></label>
    <label>Sort by<select name="sort" defaultValue={filters.sort}>
      {sorts.map(({ label, value }) => <option key={label} value={value}>{label}</option>)}
    </select></label>
    <label className="check-field"><input type="checkbox" name="available" defaultChecked={filters.available} /> Available cars only</label>
    <div className="panel-actions">
      <button className="secondary-action" type="button" onClick={clear}>Clear filters</button>
      <button className="primary-action" type="submit">Show cars</button>
    </div>
  </form>;
}

export function VehicleDetails({ car, onDates }: { car: Vehicle; onDates: () => void }) {
  return <div className="panel-stack">
    <VehicleMedia car={car} status className="panel-image" />
    <span className="vehicle-location"><Icon name="pin" />{car.area}, {city}</span>
    <p className="panel-copy">{car.partner} · {car.transmission} · {car.seats} seats</p>
    <strong className="vehicle-price">{money.format(car.rate)} <small>/ day</small></strong>
    <button className="primary-action" type="button" onClick={onDates} disabled={!car.available}>Choose dates <Icon name="arrow" /></button>
  </div>;
}

export function BookingForm({ car, onSave }: { car: Vehicle; onSave: (details: Pick<Booking, "pickup" | "dropoff" | "total">) => boolean }) {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const today = localToday();
  const days = rentalDays(pickup, dropoff);
  const total = car.rate * days + fee;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!car.available || pickup < today || days < 1) {
      setError(!car.available ? "This car is unavailable." : pickup < today ? "Choose today or a later pickup date." : "Choose a return date after pickup.");
      return;
    }
    setSaving(true);
    setError("");
    if (!onSave({ pickup, dropoff, total })) {
      setSaving(false);
      setError("This browser couldn’t save your booking. Check that local storage is available and try again.");
    }
  }

  return <>
    <p className="panel-copy">This is a demo booking saved on this device.</p>
    <form className="panel-form" onSubmit={submit}>
      <label>Pickup date<input name="pickup" type="date" min={today} required value={pickup}
        onChange={(event) => { setPickup(event.target.value); setError(""); }} /></label>
      <label>Return date<input name="dropoff" type="date" min={today} required value={dropoff}
        onChange={(event) => { setDropoff(event.target.value); setError(""); }} /></label>
      <p className="panel-copy" role="status">{days > 0
        ? `${days} ${days === 1 ? "day" : "days"} · ${money.format(total)} including fee`
        : `${money.format(car.rate)} per day, plus a ${money.format(fee)} fee`}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-action" type="submit" disabled={saving}>{saving ? "Saving…" : "Save demo booking"}</button>
    </form>
  </>;
}

export function BookingDetails({ booking }: { booking: Booking }) {
  const car = vehicles.find(({ id }) => id === booking.car);
  if (!car) return <Empty title="Booking unavailable">The vehicle details could not be loaded.</Empty>;
  return <div className="panel-stack">
    <div className="booking-top">
      <span className="row-icon"><Icon name="car" /></span>
      <div><h3 className="booking-title">{car.name}</h3><p className="booking-ref">{booking.id}</p></div>
      <BookingState status={booking.status} />
    </div>
    <RouteDates booking={booking} />
    <span className="vehicle-location"><Icon name="pin" />{car.area}, {city}</span>
    <Timeline status={booking.status} />
    <p className="vehicle-price">{money.format(booking.total)} <small>including {money.format(fee)} fee</small></p>
  </div>;
}

export function Messages({ messages, online, onSave }: {
  messages: Message[]; online: boolean; onSave: (partner: string, text: string) => boolean;
}) {
  const [partner, setPartner] = useState(partners[0]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState({ error: false, text: "" });
  const drafts = messages.filter((message) => message.partner === partner);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim()) {
      setFeedback({ error: true, text: "Write a message before saving." });
      return;
    }
    if (!onSave(partner, input.trim())) {
      setFeedback({ error: true, text: "This browser couldn’t save your draft. Try again." });
      return;
    }
    setInput("");
    setFeedback({ error: false, text: "Demo draft saved" });
  }
  return <>
    <p className="panel-copy">{online ? "Demo drafts stay on this device. Live partner messaging isn’t connected." :
      "You’re offline. Live messaging needs a connection. You can still save a demo draft here."}</p>
    <form className="panel-form" onSubmit={save}>
      <label>Rental partner<select value={partner} onChange={(event) => { setPartner(event.target.value); setFeedback({ error: false, text: "" }); }}>
        {partners.map((name) => <option key={name}>{name}</option>)}
      </select></label>
      <label>Message<textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} maxLength={500} required /></label>
      <button className="primary-action" type="submit">Save demo draft</button>
      {feedback.text && <p className={feedback.error ? "form-error" : "state-copy"} role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
    </form>
    <section className="panel-inset" aria-label="Saved drafts">
      {drafts.length ? <ul className="panel-list">{drafts.map((draft) => <li key={draft.id} className="state-copy message-content">{draft.text}</li>)}</ul> :
        <Empty title="No saved drafts">Drafts for this partner will appear here.</Empty>}
    </section>
  </>;
}

export function Notifications({ bookings, online }: { bookings: Booking[]; online: boolean }) {
  const updates = bookings.filter((booking) => booking.id.startsWith("SKY-DEMO-"));
  return <>
    <p className="panel-copy">{online ? "Booking updates from this demo appear here." : "You’re offline. Saved demo updates are available. Live updates need a connection."}</p>
    {updates.length ? <ul className="panel-list">{updates.map((booking) => <li key={booking.id} className="state-copy">
      <strong>Demo booking saved</strong><br />
      {vehicles.find(({ id }) => id === booking.car)?.name} · {dateLabel(booking.pickup)}
    </li>)}</ul> : <Empty title="You’re all caught up">New demo bookings will appear here.</Empty>}
  </>;
}
