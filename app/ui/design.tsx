import { useEffect, useId, useState, type MouseEvent, type ReactNode } from "react";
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

const partnerLogos = new Map([
  ["David’s Car", "davids-car"],
  ["Z Car Rental", "z-car-rental"],
  ["Golden Car Rental", "golden-car-rental"],
  ["Lakbay Wheels", "lakbay-wheels"],
  ["Azel's Cars", "azels-cars"],
  ["Davao Rentals", "davao-rentals"],
]);

function DavidCarMark() {
  const id = useId();
  const silhouette = `${id}-silhouette`;
  const mask = `${id}-mask`;

  return <svg className="davids-car-mark" viewBox="0 0 451 352" focusable="false">
    <defs>
      {/* Turn the red ink opaque and the pale background transparent at the edges. */}
      <filter id={silhouette} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -1.95 0 0 1.8" />
      </filter>
      <mask id={mask} x="0" y="0" width="451" height="352" maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
        <image href="/assets/davids-car-logo.png" x="-393" y="-168" width="1199" height="869" filter={`url(#${silhouette})`} />
      </mask>
    </defs>
    <rect width="451" height="352" fill="currentColor" mask={`url(#${mask})`} />
  </svg>;
}

export function PartnerBadge({ name }: { name: string }) {
  const logo = partnerLogos.get(name);
  return <span className="partner-badge" data-logo={logo} aria-hidden="true">
    {logo === "davids-car" ? <DavidCarMark /> : !logo && name.charAt(0)}
  </span>;
}

export function LocationButton({ area, onClick }: { area: string; onClick: () => void }) {
  return <button type="button" className="location-button" onClick={onClick}>
    <span className="location-text">
      <small>Your location</small>
      <strong><Icon name="pin" /><span>{area || city}</span><Icon name="down" /></strong>
    </span>
  </button>;
}

export function Hero({ title, subtitle, home }: {
  title: ReactNode; subtitle?: string; home?: boolean;
}) {
  return <section className={home ? "hero home" : "hero"} aria-labelledby="page-title">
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
