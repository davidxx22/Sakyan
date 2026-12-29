import type { ReactNode } from "react";
import { bookingStatuses, dateLabel, fee, findBookingVehicle, money, profile, type Booking, type BookingStatus, type BookingTab, type Theme } from "./data";
import { Chip, Empty, Hero, IconButton, Status } from "./design";
import { Icon, type IconName } from "./icons";

const statusDesign: Record<BookingStatus, { icon: IconName; tone: string }> = {
  Pending: { icon: "clock", tone: "warning" },
  Active: { icon: "car", tone: "positive" },
  Completed: { icon: "check", tone: "positive" },
  Cancelled: { icon: "cancel", tone: "neutral" },
};

export function BookingState({ status }: { status: BookingStatus }) {
  return <Status label={status} tone={statusDesign[status].tone} />;
}

export function RouteDates({ booking }: { booking: Booking }) {
  return <div className="booking-route">
    <div><span>Pickup</span><time dateTime={booking.pickup}>{dateLabel(booking.pickup)}</time></div>
    <i className="route-connector" aria-hidden="true" />
    <div><span>Return</span><time dateTime={booking.dropoff}>{dateLabel(booking.dropoff)}</time></div>
  </div>;
}

export function Timeline({ status }: { status: BookingStatus }) {
  if (status === "Cancelled") return null;
  const current = { Pending: 0, Active: 2, Completed: 3 }[status];
  return <ol className="timeline" aria-label="Booking progress">
    {["Submitted", "Approved", "Active", "Completed"].map((stage, index) =>
      <li key={stage} className={index <= current ? "complete" : undefined} aria-current={index === current ? "step" : undefined}>
        <span className="timeline-dot">{index <= current && <Icon name="check" />}</span>{stage}
      </li>)}
  </ol>;
}

function BookingCard({ booking, onDetails }: { booking: Booking; onDetails: () => void }) {
  const car = findBookingVehicle(booking.car);
  if (!car) return null;
  return <article className={booking.status === "Active" ? "booking-card is-active" : "booking-card"}>
    <div className="booking-top">
      <span className={booking.status === "Cancelled" ? "row-icon neutral" : "row-icon"}><Icon name={statusDesign[booking.status].icon} /></span>
      <div><h2 className="booking-title">{car.name}</h2><p className="booking-ref">{booking.id}</p></div>
      <div className="booking-amount"><strong>{money.format(booking.total)}</strong><small>incl. {money.format(fee)} fee</small></div>
    </div>
    <RouteDates booking={booking} />
    <Timeline status={booking.status} />
    <div className="booking-footer">
      <BookingState status={booking.status} />
      <button type="button" className="text-link" aria-label={`Details for ${car.name} booking ${booking.id}`} onClick={onDetails}>
        Details <Icon name="right" />
      </button>
    </div>
  </article>;
}

export function Bookings({ bookings, tab, ready, onTab, onDetails, onRefresh }: {
  bookings: Booking[]; tab: BookingTab; ready: boolean; onTab: (tab: BookingTab) => void;
  onDetails: (booking: Booking) => void; onRefresh: () => void;
}) {
  const results = bookings.filter(({ status }) => tab === "All" || tab === status);
  return <>
    <Hero title="My bookings" subtitle="Pickup and return dates, all in one place" />
    <div className="sheet">
      <div className="booking-controls">
        <div className="chip-list" aria-label="Filter bookings by status">
          {bookingStatuses.map((status) => <Chip key={status} label={status} pressed={tab === status}
            count={ready ? bookings.filter((booking) => status === "All" || booking.status === status).length : undefined}
            onClick={() => onTab(status)} />)}
        </div>
        <IconButton name="refresh" label="Refresh bookings" onClick={onRefresh} />
      </div>
      <section className="booking-list" aria-label="Your bookings" aria-busy={!ready}>
        {!ready ? <p role="status" className="state-copy">Loading bookings…</p> : results.length ?
          results.map((booking) => <BookingCard key={booking.id} booking={booking} onDetails={() => onDetails(booking)} />) :
          <Empty title={tab === "All" ? "No bookings" : `No ${tab.toLowerCase()} bookings`}>Bookings with this status will appear here.</Empty>}
      </section>
    </div>
  </>;
}

function ProfileRow({ label, icon, value, href, onClick, description, tone, status }: {
  label: string; icon: IconName; value?: string; href?: string; onClick?: () => void; description?: string; tone?: string; status?: ReactNode;
}) {
  const row = <>
    <span className={`row-icon ${tone ?? ""}`}><Icon name={icon} /></span>
    <span className="row-copy"><span className="label">{label}</span>{description && <small>{description}</small>}</span>
    {status ?? (value && <span className="row-value">{value}</span>)}
    {(href || onClick) && <Icon name="right" />}
  </>;
  if (href) return <a className="profile-row" href={href}>{row}</a>;
  return onClick ? <button type="button" className="profile-row" onClick={onClick}>{row}</button> : <div className="profile-row">{row}</div>;
}

function ProfileGroup({ title, children }: { title: string; children: ReactNode }) {
  return <section className="profile-set"><h2 className="section-title">{title}</h2><div className="profile-rows">{children}</div></section>;
}

export function Profile({ theme, installed, onAppearance, onMessages, onPartner, onInstall }: {
  theme: Theme; installed: boolean; onAppearance: () => void; onMessages: () => void;
  onPartner: () => void; onInstall: () => void;
}) {
  return <>
    <Hero title="Profile" subtitle="Manage your account and preferences" />
    <div className="sheet">
      <section className="profile-summary" aria-label="Account overview">
        <span className="avatar" aria-hidden="true">{profile.name.charAt(0)}</span>
        <div className="identity"><h2 className="profile-name">{profile.name}</h2><p>{profile.email}</p></div>
        <Status label={profile.role} />
      </section>
      <div className="profile-groups">
        <div className="profile-column">
          <ProfileGroup title="Account">
            <ProfileRow label="Full name" icon="profile" value={profile.name} />
            <ProfileRow label="Email" icon="mail" value={profile.email} />
            <ProfileRow label="Phone" icon="phone" value="Not set" />
            <ProfileRow label="Role" icon="role" value={profile.role} />
          </ProfileGroup>
        </div>
        <div className="profile-column">
          <ProfileGroup title="Verification">
            <ProfileRow label="Identity verified" icon="shield" description="Your demo account is verified" tone="positive" status={<Status label="Verified" tone="positive" />} />
          </ProfileGroup>
          <ProfileGroup title="Earn with Sakyan">
            <ProfileRow label="Become a partner" icon="car" description="List your car and start earning" status={<Status label="Coming soon" tone="warning" />} onClick={onPartner} />
          </ProfileGroup>
          <ProfileGroup title="Settings">
            <ProfileRow label="Appearance" icon={theme === "dark" ? "moon" : "sun"} value={theme === "dark" ? "Dark" : "Light"} onClick={onAppearance} />
            <ProfileRow label="Notifications" icon="bell" href="/notifications/?from=profile" />
            <ProfileRow label="Messages" icon="chat" onClick={onMessages} />
            <ProfileRow label="Install Sakyan" icon="download" value={installed ? "Installed" : undefined} onClick={onInstall} />
          </ProfileGroup>
        </div>
      </div>
    </div>
  </>;
}
