import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { city, money, type Vehicle } from "./data";

export function IconButton({ name, label, onClick, className = "" }: {
  name: IconName; label: string; onClick: () => void; className?: string;
}) {
  return <button className={`icon-button ${className}`} type="button" aria-label={label} title={label} onClick={onClick}>
    <Icon name={name} />
  </button>;
}

export function SecondaryPageHeader({ title, action }: { title: string; action?: ReactNode }) {
  const [backHref, setBackHref] = useState("/");

  useEffect(() => {
    if (new URLSearchParams(location.search).get("from") === "profile") setBackHref("/profile/");
  }, []);

  function goBack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (history.length > 1 && document.referrer === event.currentTarget.href) {
      event.preventDefault();
      history.back();
    }
  }

  return <header className="secondary-page-header">
    <a className="icon-button secondary-page-back" href={backHref} onClick={goBack} aria-label="Back"><Icon name="left" /></a>
    <h1>{title}</h1>
    {action}
  </header>;
}

export function PartnerInitial({ name }: { name: string }) {
  return <span className="partner-initial" aria-hidden="true">{name.charAt(0)}</span>;
}

export function LocationButton({ area, onClick }: { area: string; onClick: () => void }) {
  return <button type="button" className="location-button" onClick={onClick}>
    <span className="location-text">
      <small>Your location</small>
      <strong><Icon name="pin" /><span>{area || city}</span><Icon name="down" /></strong>
    </span>
  </button>;
}

export function Hero({ title, subtitle, location, action }: {
  title: ReactNode; subtitle?: string; location?: ReactNode; action?: ReactNode;
}) {
  return <section className={location ? "hero home" : "hero"} aria-labelledby="page-title">
    <svg className="route-art" viewBox="0 0 580 248" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      <path d="M689-54 454 99c-55 36-55 93-143 118-70 20-148-11-193 46M613-67 399 79c-59 41-53 85-133 101-63 13-113-7-167 33M660 289c-109-38-103-113-200-156-66-29-102-7-143-63l-50-72M592 330c-63-38-66-116-154-153-83-35-115-19-155-78L211-7" stroke="currentColor" strokeWidth="17" opacity=".36" />
      <path d="M120 259c32-63 81-51 143-55 61-3 78-39 108-72 21-23 56-35 88-36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 8" />
      <circle cx="459" cy="96" r="27" stroke="currentColor" opacity=".8" />
      <circle cx="459" cy="96" r="39" stroke="currentColor" opacity=".45" />
      <circle className="route-pin" cx="459" cy="96" r="7" fill="currentColor" />
    </svg>
    {location && <div className="hero-tools">
      {location}
      {action}
    </div>}
    <h1 id="page-title">{title}</h1>
    {subtitle && <p>{subtitle}</p>}
  </section>;
}

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-head"><h2>{title}</h2>{children}</div>;
}

export function Chip({ label, pressed, icon, count, onClick }: {
  label: ReactNode; pressed?: boolean; icon?: IconName; count?: number; onClick: () => void;
}) {
  return <button type="button" className="chip" aria-pressed={pressed} onClick={onClick}>
    {icon && <Icon name={icon} />}{label}{Boolean(count) && <span className="count">({count})</span>}
  </button>;
}

export function Status({ label, tone = "" }: { label: string; tone?: string }) {
  return <span className={`status ${tone}`}>{label}</span>;
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p></div>;
}

export function VehicleMedia({ car, status = false, className = "" }: { car: Vehicle; status?: boolean; className?: string }) {
  return <span className={`vehicle-media ${className}`} style={{ backgroundImage: `url("${car.photo}")` }}>
    {status && <span className="vehicle-status"><Status label={car.available ? "Available" : "Unavailable"} tone={car.available ? "positive" : "neutral"} /></span>}
  </span>;
}

export function VehicleCard({ car, onOpen }: { car: Vehicle; onOpen: (car: Vehicle) => void }) {
  return <button type="button" className="vehicle-card" onClick={() => onOpen(car)}>
    <VehicleMedia car={car} status />
    <span className="vehicle-body">
      <span className="vehicle-title">
        <span className="vehicle-name">{car.name}</span>
        <span className="vehicle-rating" title="Sample rating">
          <Icon name="star" /><span className="clip-label">Sample rating </span>{car.demoRating.toFixed(1)}
          <span className="clip-label"> out of 5</span>
        </span>
      </span>
      <span className="vehicle-location"><Icon name="pin" /><span>{car.area}</span></span>
      <span className="vehicle-footer">
        <span className="vehicle-spec"><Icon name={car.transmission === "Manual" ? "manual" : "automatic"} />{car.transmission}</span>
        <span className="vehicle-price">{money.format(car.rate)} <small>/ day</small></span>
      </span>
    </span>
  </button>;
}
