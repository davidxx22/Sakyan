import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  categories, city, dateLabel, fee, findBookingVehicle, localToday, money, pickupAreas, rentalDays, sorts,
  type Booking, type Category, type Filters, type Sort, type Vehicle,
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
  const car = findBookingVehicle(booking.car);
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
