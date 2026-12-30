"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookings, Profile } from "./account";
import { Cars, Home } from "./catalog";
import {
  bookingStatuses, catalogHref, emptyFilters, pickupAreas, readBookings, readFilters, readMessages, readPreference, readSeenMessages,
  saveLocal, sorts, storageKeys, type Booking, type BookingTab, type Filters, type Message, type Screen, type Theme, type Vehicle, type View,
} from "./data";
import { Icon } from "./icons";
import { getUnreadMessageIds, Messages } from "./messages";
import { Navigation } from "./navigation";
import { Notifications } from "./notifications";
import { AreaChoices, BookingDetails, BookingForm, FiltersForm, Panel, VehicleDetails } from "./panels";
import { PullToRefresh } from "./pull-to-refresh";
import { usePwa } from "./use-pwa";

type Dialog =
  | { kind: "location" | "areas" | "sort" | "filters" | "appearance" | "partner" | "install" }
  | { kind: "vehicle" | "dates"; car: Vehicle }
  | { kind: "booking"; booking: Booking };

function bookingTab(search: string): BookingTab {
  const status = new URLSearchParams(search).get("status");
  return bookingStatuses.find((value) => value === status) ?? "All";
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export default function SakyanApp({ screen }: { screen: Screen }) {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [view, setView] = useState<View>("grid");
  const [theme, setTheme] = useState<Theme>("light");
  const [area, setArea] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [seenMessages, setSeenMessages] = useState<string[]>([]);
  const [tab, setTab] = useState<BookingTab>("All");
  const [toast, setToast] = useState("");
  const [installFeedback, setInstallFeedback] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pwa = usePwa();
  const secondaryPage = screen === "notifications" || screen === "messages";
  const unreadMessageIds = getUnreadMessageIds(seenMessages);

  useEffect(() => {
    function updateFromUrl() {
      if (screen === "cars") setFilters(readFilters(location.search));
      if (screen === "bookings") setTab(bookingTab(location.search));
    }
    function refreshSeenMessages() {
      setSeenMessages(readSeenMessages());
    }
    function refreshLocal() {
      const preference = readPreference(storageKeys.theme) === "dark" ? "dark" : "light";
      setTheme(preference);
      document.documentElement.dataset.theme = preference;
      if (secondaryPage) {
        const paper = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paper);
      }
      setArea(pickupAreas.find((value) => value === readPreference(storageKeys.area)) ?? "");
      setBookings(readBookings());
      setMessages(readMessages());
      refreshSeenMessages();
    }
    updateFromUrl();
    refreshLocal();
    setReady(true);
    if (screen === "bookings" && new URLSearchParams(location.search).has("saved")) {
      history.replaceState(history.state, "", "/bookings/?status=Pending");
      flash("Demo booking saved");
    }
    window.addEventListener("popstate", updateFromUrl);
    window.addEventListener("storage", refreshLocal);
    window.addEventListener("pageshow", refreshSeenMessages);
    return () => {
      window.removeEventListener("popstate", updateFromUrl);
      window.removeEventListener("storage", refreshLocal);
      window.removeEventListener("pageshow", refreshSeenMessages);
      clearTimeout(toastTimer.current);
    };
  }, [screen, secondaryPage]);

  function flash(message: string) {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(""), 3500);
  }

  function changeFilters(next: Filters) {
    if (screen !== "cars") {
      location.assign(catalogHref(next));
      return;
    }
    setFilters(next);
    history.replaceState(history.state, "", catalogHref(next));
  }

  function changeTab(next: BookingTab) {
    setTab(next);
    history.replaceState(history.state, "", next === "All" ? "/bookings/" : `/bookings/?status=${next}`);
  }

  function changeTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    setDialog(null);
    if (!saveLocal(storageKeys.theme, next)) flash("Appearance changed for this session");
  }

  function chooseLocation(next: string) {
    setArea(next);
    const saved = saveLocal(storageKeys.area, next);
    setDialog(null);
    flash(saved ? "Location updated" : "Location changed for this session");
  }

  async function refreshApp() {
    const [result] = await Promise.all([
      pwa.checkForUpdate(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 360)),
    ]);
    if (result === "reload") {
      window.location.reload();
      return;
    }
    flash(result === "offline" ? "You’re offline. Reconnect to check for updates." : "Couldn’t check for updates. Pull down to try again.");
  }

  function refreshBookings() {
    setBookings(readBookings(bookings));
    flash(pwa.online ? "Demo bookings refreshed" : "Saved bookings refreshed on this device");
  }

  function saveBooking(car: Vehicle, details: Pick<Booking, "pickup" | "dropoff" | "total">) {
    const next: Booking = { ...details, id: `SKY-DEMO-${newId()}`, car: car.id, status: "Pending", created: new Date().toISOString() };
    if (!saveLocal(storageKeys.bookings, JSON.stringify([next, ...readBookings(bookings)]))) return false;
    location.assign("/bookings/?status=Pending&saved=1");
    return true;
  }

  function saveDraft(partner: string, text: string) {
    const next = [{ id: newId(), partner, text, created: new Date().toISOString() }, ...readMessages(messages)];
    if (!saveLocal(storageKeys.messages, JSON.stringify(next))) return false;
    setMessages(next);
    flash("Demo draft saved");
    return true;
  }

  function markMessagesRead(ids: string[]) {
    const next = [...new Set([...readSeenMessages(seenMessages), ...ids])];
    saveLocal(storageKeys.seenMessages, JSON.stringify(next));
    setSeenMessages(next);
  }

  const catalogActions = {
    onVehicle: (car: Vehicle) => setDialog({ kind: "vehicle", car }),
    onArea: () => setDialog({ kind: "areas" }),
  };

  function renderPanel(): { title: string; body: ReactNode } | null {
    if (!dialog) return null;
    switch (dialog.kind) {
      case "location":
        return { title: "Your location", body: <AreaChoices current={area} onSelect={chooseLocation} /> };
      case "areas":
        return { title: "Find cars near you", body: <AreaChoices current={screen === "cars" ? filters.area : area}
          onSelect={(next) => { setDialog(null); changeFilters({ ...filters, area: next }); }} /> };
      case "filters":
        return { title: "Filter cars", body: <FiltersForm filters={screen === "cars" ? filters : { ...emptyFilters, area }}
          apply={(next) => { setDialog(null); changeFilters(next); }}
          clear={() => { setDialog(null); changeFilters(emptyFilters); }} /> };
      case "sort":
        return { title: "Sort cars", body: <div className="panel-stack">{sorts.map(({ value, label }) =>
          <button className="choice" key={label} type="button" aria-pressed={value === filters.sort} onClick={() => {
            setDialog(null);
            changeFilters({ ...filters, sort: value });
          }}><Icon name="sort" />{label}</button>)}</div> };
      case "vehicle":
        return { title: dialog.car.name, body: <VehicleDetails car={dialog.car} onDates={() => setDialog({ kind: "dates", car: dialog.car })} /> };
      case "dates":
        return { title: `Book ${dialog.car.name}`, body: <BookingForm car={dialog.car} onSave={(details) => saveBooking(dialog.car, details)} /> };
      case "booking":
        return { title: "Booking details", body: <BookingDetails booking={dialog.booking} /> };
      case "appearance":
        return { title: "Appearance", body: <div className="panel-stack">
          <button className="choice" type="button" aria-pressed={theme === "light"} onClick={() => changeTheme("light")}><Icon name="sun" />Light</button>
          <button className="choice" type="button" aria-pressed={theme === "dark"} onClick={() => changeTheme("dark")}><Icon name="moon" />Dark</button>
        </div> };
      case "partner":
        return { title: "Become a partner", body: <p className="panel-copy">Partner sign-ups are coming soon.</p> };
      case "install":
        return { title: "Install Sakyan", body: <div className="panel-stack">
          <p className="panel-copy">{pwa.installed ? "Sakyan is installed." : "Install Sakyan for faster access from your home screen or apps menu."}</p>
          {!pwa.installed && pwa.canPrompt && <button className="primary-action" type="button" onClick={async () => {
            const result = await pwa.install();
            setInstallFeedback(result === "dismissed" ? "Installation was dismissed." : result === "unavailable" ? "Use your browser’s install menu to continue." : "");
          }}>Install app</button>}
          {!pwa.installed && !pwa.canPrompt && <p className="panel-copy">In Chrome or Edge, use the browser’s install menu. On iPhone or iPad, open Sakyan in Safari, tap Share, then Add to Home Screen.</p>}
          {installFeedback && <p className="state-copy" role="status">{installFeedback}</p>}
          <p className="state-copy">{pwa.offlineReady ? "Offline access is ready." : pwa.workerError ?
            "Offline setup couldn’t finish. Reconnect and reload Sakyan to try again." :
            "Open the production app online once to prepare offline access."}</p>
        </div> };
    }
  }

  const panel = renderPanel();

  return <>
    <a className="skip-link" href="#content">Skip to content</a>
    <div className={secondaryPage ? "app-shell secondary-page-shell" : "app-shell"}>
      {!secondaryPage && <Navigation screen={screen} />}
      <main id="content" tabIndex={-1}>
        <PullToRefresh onRefresh={refreshApp}>
          <div className={secondaryPage ? "screen pwa-screen secondary-page" : "screen pwa-screen"}>
            {!pwa.online && screen !== "messages" && <p className="offline-notice" role="status"><strong>You’re offline.</strong>{" "}
              {screen === "notifications" ? "Saved booking updates are available on this device." :
                "Demo cars and bookings are available on this device. Live updates need a connection."}
            </p>}
            {screen === "notifications" && <Notifications bookings={bookings} ready={ready} />}
            {screen === "messages" && <Messages messages={messages} online={pwa.online} ready={ready}
              unreadIds={unreadMessageIds} onRead={markMessagesRead} onSave={saveDraft} />}
            {screen === "home" && <Home {...catalogActions} area={area} unreadCount={ready ? unreadMessageIds.length : 0}
              onLocation={() => setDialog({ kind: "location" })} />}
            {screen === "cars" && <Cars {...catalogActions} filters={filters} view={view} onChange={changeFilters}
              onFilters={() => setDialog({ kind: "filters" })} onSort={() => setDialog({ kind: "sort" })}
              onLayout={() => setView((current) => current === "grid" ? "list" : "grid")} />}
            {screen === "bookings" && <Bookings bookings={bookings} tab={tab} ready={ready} onTab={changeTab} onRefresh={refreshBookings}
              onDetails={(booking) => setDialog({ kind: "booking", booking })} />}
            {screen === "profile" && <Profile theme={theme} installed={pwa.installed}
              onAppearance={() => setDialog({ kind: "appearance" })}
              onPartner={() => setDialog({ kind: "partner" })} onInstall={() => { setInstallFeedback(""); setDialog({ kind: "install" }); }} />}
          </div>
        </PullToRefresh>
      </main>
    </div>
    {panel && <Panel title={panel.title} close={() => setDialog(null)}>{panel.body}</Panel>}
    <div className="toast" role="status" hidden={!toast}>{toast}</div>
  </>;
}
