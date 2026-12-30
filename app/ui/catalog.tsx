import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { catalogHref, filterCars, partners, profile, vehicles, emptyFilters, type Filters, type Vehicle, type View } from "./data";
import { Icon } from "./icons";
import { Chip, Empty, Hero, IconButton, LocationButton, PartnerBadge, SectionHead, VehicleCard } from "./design";

function SearchBar({ query, onQuery, onSubmit, onFilters, filtered }: {
  query: string; onQuery: (value: string) => void; onSubmit: () => void;
  onFilters?: () => void; filtered?: boolean;
}) {
  return <div className="search-bar">
    <form className="search-form" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <Icon name="search" />
      <label className="clip-label" htmlFor="vehicle-search">Search cars, companies, or location</label>
      <input id="vehicle-search" name="q" type="search" placeholder="Search cars, companies, or location" value={query}
        onChange={(event) => onQuery(event.target.value)} enterKeyHint="search" autoComplete="off" maxLength={120} />
    </form>
    {onFilters && <IconButton name="filters" label="Filter cars" className={filtered ? "is-filtered" : ""} onClick={onFilters} />}
  </div>;
}

type CatalogActions = {
  onVehicle: (car: Vehicle) => void; onArea: () => void;
};

const featuredSlides = [1, 2, 3];
const slideCount = featuredSlides.length;
const loopSlides = [featuredSlides[slideCount - 1], ...featuredSlides, featuredSlides[0]];
const featuredSlideInterval = 5000;

function slideOffset(track: HTMLDivElement, index: number) {
  const slide = track.children[index];
  return slide instanceof HTMLElement ? slide.offsetLeft : 0;
}

function resetLoopEdge(track: HTMLDivElement) {
  // The copies at each end look identical to the real slides they jump to.
  if (track.scrollLeft <= 1) {
    track.scrollTo({ left: slideOffset(track, slideCount), behavior: "instant" });
  } else if (track.scrollLeft >= slideOffset(track, slideCount + 1) - 1) {
    track.scrollTo({ left: slideOffset(track, 1), behavior: "instant" });
  }
}

function FeaturedPartnerCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const indicatorTrack = useRef<HTMLDivElement>(null);
  const edgeTimer = useRef<number | undefined>(undefined);
  const [activeSlide, setActiveSlide] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [touching, setTouching] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const partner = "Z Car Rental";
  const href = catalogHref({ ...emptyFilters, partner });

  useLayoutEffect(() => {
    const container = track.current;
    if (container) container.scrollTo({ left: slideOffset(container, 1), behavior: "instant" });
    return () => window.clearTimeout(edgeTimer.current);
  }, []);

  const showSlide = useCallback((index: number) => {
    const container = track.current;
    if (!container) return;
    const step = slideOffset(container, 1);
    if (!step) return;
    resetLoopEdge(container);
    const current = Math.round(container.scrollLeft / step);
    let target = index + 1;
    if (current === slideCount && index === 0) target = slideCount + 1;
    if (current === 1 && index === slideCount - 1) target = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({ left: slideOffset(container, target), behavior: reducedMotion ? "instant" : "smooth" });
  }, []);

  function resetAfterScroll() {
    window.clearTimeout(edgeTimer.current);
    // Wait until native swipe momentum and snapping have finished.
    edgeTimer.current = window.setTimeout(() => {
      if (track.current) resetLoopEdge(track.current);
    }, 140);
  }

  function finishTouch() {
    setTouching(false);
    resetAfterScroll();
  }

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      setReducedMotion(motion.matches);
    }
    function updateVisibility() {
      setVisible(!document.hidden);
    }
    updateMotion();
    updateVisibility();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || keyboardFocus || touching || hovered || !visible) return;
    const timer = window.setTimeout(() => showSlide((activeSlide + 1) % slideCount), featuredSlideInterval);
    return () => window.clearTimeout(timer);
  }, [activeSlide, hovered, keyboardFocus, reducedMotion, showSlide, touching, visible]);

  return <section className="partner-carousel" aria-label="Featured rental partner" aria-roledescription="carousel"
    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    onTouchStart={() => {
      window.clearTimeout(edgeTimer.current);
      setTouching(true);
    }}
    onTouchEnd={(event) => { if (event.touches.length === 0) finishTouch(); }}
    onTouchCancel={finishTouch}
    onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
    }}>
    <div className="partner-carousel-track" ref={track} onScroll={(event) => {
      const container = event.currentTarget;
      const step = slideOffset(container, 1);
      if (!step) return;
      const position = Math.max(0, Math.min(slideCount + 1, container.scrollLeft / step));
      const indicator = indicatorTrack.current;
      if (indicator) {
        indicator.style.transform = `translateX(${(position - 1) / slideCount * 100}%)`;
        const stretch = 1 + .3 * Math.sin((position % 1) * Math.PI);
        indicator.style.setProperty("--partner-indicator-stretch", String(stretch));
      }
      const nearest = Math.round(position);
      setActiveSlide((nearest + slideCount - 1) % slideCount);
      if (!touching && (nearest === 0 || nearest === slideCount + 1)) resetAfterScroll();
    }}>
      {loopSlides.map((number, index) => {
        const clone = index === 0 || index === slideCount + 1;
        const current = !clone && activeSlide === index - 1;
        return <div key={index} className="partner-card" role="group" data-loop-clone={clone || undefined}
          aria-roledescription="slide" aria-label={`${number} of ${slideCount}`} aria-hidden={!current}>
          <div className="partner-copy">
            <p>Featured rental partner</p><h2>{partner}</h2>
            <a className="partner-action" href={href} tabIndex={current ? undefined : -1}>
              Browse cars <Icon name="right" />
            </a>
          </div>
          <img className="partner-vehicle" src="/assets/tucson-partner-cutout.webp" width={840} height={505} alt="Hyundai Tucson" />
        </div>;
      })}
    </div>
    <div className="partner-carousel-controls" role="group" aria-label="Choose a featured card">
      {featuredSlides.map((number, index) => <button type="button" key={number}
        aria-label={`Show card ${number} of ${slideCount}`}
        aria-current={activeSlide === index ? "true" : undefined} onClick={() => showSlide(index)} />)}
      <div className="partner-carousel-indicator" aria-hidden="true">
        <div className="partner-carousel-indicator-track" ref={indicatorTrack}>
          {[-1, 0, 1].map((copy) => <span key={copy} style={{ left: `${(copy + .5 / slideCount) * 100}%` }} />)}
        </div>
      </div>
    </div>
  </section>;
}

function HomeCarRow({ title, cars, href, linkLabel, onVehicle }: {
  title: string; cars: readonly Vehicle[]; href: string; linkLabel: string; onVehicle: (car: Vehicle) => void;
}) {
  return <section className="home-car-section" aria-label={title}>
    <SectionHead title={title}><a className="text-link" href={href} aria-label={linkLabel}>See all</a></SectionHead>
    <div className="vehicle-grid home-vehicles">
      {cars.slice(0, 3).map((car) => <VehicleCard key={car.id} car={car} onOpen={onVehicle} />)}
    </div>
  </section>;
}

const nearbyFilters: Filters = { ...emptyFilters, area: "Buhangin" };

function PartnerLabel({ name }: { name: string }) {
  return <><PartnerBadge name={name} />{name}</>;
}

export function Home({ area, unreadCount, onLocation, onVehicle, onArea }: CatalogActions & {
  area: string; unreadCount: number; onLocation: () => void;
}) {
  const [query, setQuery] = useState("");
  const [greeting, setGreeting] = useState("Hello");
  const messagesLabel = unreadCount > 0 ? `Messages, ${unreadCount} unread ${unreadCount === 1 ? "message" : "messages"}` : "Messages";

  useEffect(() => {
    function updateGreeting() {
      const hour = new Date().getHours();
      setGreeting(hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening");
    }

    updateGreeting();
    const timer = window.setInterval(updateGreeting, 60_000);
    document.addEventListener("visibilitychange", updateGreeting);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", updateGreeting);
    };
  }, []);

  return <>
    <div className="hero-tools home-tools">
      <LocationButton area={area} onClick={onLocation} />
      <div className="hero-action-pill" role="group" aria-label="Home actions">
        <a className="icon-button hero-message-link" href="/messages/" aria-label={messagesLabel} title={messagesLabel}>
          <Icon name="chat" />
          {unreadCount > 0 && <span className="message-unread-count" aria-hidden="true">{unreadCount}</span>}
        </a>
        <a className="icon-button" href="/notifications/" aria-label="Notifications" title="Notifications"><Icon name="bell" /></a>
      </div>
    </div>
    <div className="home-header">
      <Hero home title={<span className="home-greeting">{greeting},{" "}<strong>{profile.name}</strong></span>} />
    </div>
    <div className="sheet home-sheet">
      <SearchBar query={query} onQuery={setQuery}
        onSubmit={() => { location.assign(catalogHref({ ...emptyFilters, query, area })); }} />
      <FeaturedPartnerCarousel />
      <section className="partner-section" aria-label="Our partners">
        <SectionHead title="Our partners" />
        <div className="home-partners">
          {partners.map((partner) =>
            <a key={partner} className="home-partner-link" href={catalogHref({ ...emptyFilters, partner })}>
              <PartnerBadge name={partner} />
              <span className="home-partner-name" title={partner}>{partner}</span>
            </a>)}
        </div>
      </section>
      <button type="button" className="pickup-card" onClick={onArea}>
        <span className="mini-map" aria-hidden="true"><Icon name="pin" /></span>
        <span><strong>Find cars near you</strong><small>Browse by pickup area</small></span>
        <span className="arrow"><Icon name="right" /></span>
      </button>
      <HomeCarRow title="Available near you" cars={filterCars(nearbyFilters)} href={catalogHref(nearbyFilters)}
        linkLabel="See all available cars near you" onVehicle={onVehicle} />
      <HomeCarRow title="Featured cars" cars={vehicles} href="/cars/"
        linkLabel="See all cars" onVehicle={onVehicle} />
    </div>
  </>;
}

export function Cars({ filters, view, onChange, onSort, onLayout, onVehicle, onFilters, onArea }: CatalogActions & {
  filters: Filters; view: View; onChange: (filters: Filters) => void; onFilters: () => void; onSort: () => void; onLayout: () => void;
}) {
  const { query, category, partner, area, available, sort } = filters;
  const filtered = Boolean(category || partner || area || available || sort);
  const cars = filterCars(filters);
  const partnerHasNoListings = partner && !vehicles.some((car) => car.partner === partner);
  const updateCategory = (value: "Manual" | "Automatic") => onChange({ ...filters, category: category === value ? "" : value });
  return <>
    <Hero title="Browse cars" subtitle="Compare rentals from Davao partners" />
    <div className="sheet">
      <div className="catalog-toolbar">
        <SearchBar query={query} filtered={filtered} onQuery={(value) => onChange({ ...filters, query: value })}
          onSubmit={() => document.getElementById("results-title")?.focus()} onFilters={onFilters} />
        <div className="chip-list" aria-label="Quick filters">
          <Chip label="Available" icon="check" pressed={available} onClick={() => onChange({ ...filters, available: !available })} />
          <Chip label={sort === "low" ? "Price low to high" : sort === "high" ? "Price high to low" : "Sort"} icon="sort" onClick={onSort} />
          <Chip label="Manual" icon="manual" pressed={category === "Manual"} onClick={() => updateCategory("Manual")} />
          <Chip label="Automatic" icon="automatic" pressed={category === "Automatic"} onClick={() => updateCategory("Automatic")} />
          {area && <Chip label={area} icon="pin" pressed onClick={onArea} />}
        </div>
      </div>
      <section className="partner-section" aria-label="Our partners">
        <SectionHead title="Our partners" />
        <div className="chip-list">
          <Chip label="All partners" pressed={!partner} onClick={() => onChange({ ...filters, partner: "" })} />
          {partners.map((name) => <Chip key={name} label={<PartnerLabel name={name} />} pressed={partner === name}
            onClick={() => onChange({ ...filters, partner: name })} />)}
        </div>
      </section>
      <section aria-label="Car results">
        <div className="results-head">
          <h2 className="section-title" aria-live="polite" id="results-title" tabIndex={-1}>{cars.length} {cars.length === 1 ? "car" : "cars"} found</h2>
          <div className="results-actions">
            {(query || filtered) && <button className="text-link" type="button" onClick={() => {
              onChange(emptyFilters);
              document.getElementById("vehicle-search")?.focus();
            }}>Clear filters</button>}
            <IconButton name={view === "list" ? "grid" : "list"}
              label={view === "list" ? "Switch to grid view" : "Switch to list view"} onClick={onLayout} />
          </div>
        </div>
        {cars.length ? <div className={view === "list" ? "vehicle-grid is-list" : "vehicle-grid"}>
          {cars.map((car) => <VehicleCard key={car.id} car={car} onOpen={onVehicle} />)}
        </div> : partnerHasNoListings ? <Empty title="No cars listed yet">No demo vehicles are listed for {partner}.</Empty> :
          <Empty title="No cars found">Try another name, pickup area or filter.</Empty>}
      </section>
    </div>
  </>;
}
