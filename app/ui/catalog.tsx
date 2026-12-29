import { useCallback, useEffect, useRef, useState } from "react";
import { categories, catalogHref, filterCars, partners, vehicles, emptyFilters, type Filters, type Vehicle, type View } from "./data";
import { Icon } from "./icons";
import { Chip, Empty, Hero, IconButton, LocationButton, SectionHead, VehicleCard } from "./design";

function SearchBar({ query, onQuery, onSubmit, onFilters, filtered }: {
  query: string; onQuery: (value: string) => void; onSubmit: () => void;
  onFilters: () => void; filtered?: boolean;
}) {
  return <div className="search-bar">
    <form className="search-form" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <Icon name="search" />
      <label className="clip-label" htmlFor="vehicle-search">Search cars, companies, or location</label>
      <input id="vehicle-search" name="q" type="search" placeholder="Search cars, companies, or location" value={query}
        onChange={(event) => onQuery(event.target.value)} enterKeyHint="search" autoComplete="off" maxLength={120} />
    </form>
    <IconButton name="filters" label="Filter cars" className={filtered ? "is-filtered" : ""} onClick={onFilters} />
  </div>;
}

type CatalogActions = {
  onVehicle: (car: Vehicle) => void; onFilters: () => void; onArea: () => void;
};

const featuredSlides = [1, 2, 3];
const featuredSlideInterval = 3000;

function FeaturedPartnerCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [touching, setTouching] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const partner = partners[0];
  const href = catalogHref({ ...emptyFilters, partner });

  const showSlide = useCallback((index: number) => {
    const container = track.current;
    const slide = container?.children[index];
    if (!container || !(slide instanceof HTMLElement)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({ left: slide.offsetLeft, behavior: reducedMotion ? "instant" : "smooth" });
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      if (motion.matches) setPlaying(false);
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
    if (!playing || touching || hovered || !visible) return;
    const timer = window.setTimeout(() => showSlide((activeSlide + 1) % featuredSlides.length), featuredSlideInterval);
    return () => window.clearTimeout(timer);
  }, [activeSlide, hovered, playing, showSlide, touching, visible]);

  return <section className="partner-carousel" aria-label="Featured rental partner" aria-roledescription="carousel"
    onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
    onTouchStart={() => setTouching(true)}
    onTouchEnd={(event) => { if (event.touches.length === 0) setTouching(false); }}
    onTouchCancel={() => setTouching(false)}
    onFocus={(event) => {
      if (event.target.matches(":focus-visible") && !event.target.closest(".partner-carousel-rotation")) setPlaying(false);
    }}>
    <IconButton className="partner-carousel-rotation" name={playing ? "pause" : "play"}
      label={playing ? "Pause carousel" : "Play carousel"} onClick={() => setPlaying((current) => !current)} />
    <div className="partner-carousel-track" ref={track} onScroll={(event) => {
      const container = event.currentTarget;
      const second = container.children[1];
      if (!(second instanceof HTMLElement) || !second.offsetLeft) return;
      const nearest = Math.round(container.scrollLeft / second.offsetLeft);
      setActiveSlide(Math.max(0, Math.min(featuredSlides.length - 1, nearest)));
    }}>
      {featuredSlides.map((number, index) => <div key={number} className="partner-card" role="group"
        aria-roledescription="slide" aria-label={`${number} of ${featuredSlides.length}`} aria-hidden={activeSlide !== index}>
        <div className="partner-copy">
          <p>Featured rental partner</p><h2>{partner}</h2>
          <a className="partner-action" href={href} tabIndex={activeSlide === index ? undefined : -1}>
            Browse partner cars <Icon name="arrow" />
          </a>
        </div>
        <img className="partner-vehicle" src="/assets/vios-partner-cutout.webp" width={840} height={482} alt="" />
      </div>)}
    </div>
    <div className="partner-carousel-controls" role="group" aria-label="Choose a featured card">
      {featuredSlides.map((number, index) => <button type="button" key={number}
        aria-label={`Show card ${number} of ${featuredSlides.length}`}
        aria-current={activeSlide === index ? "true" : undefined} onClick={() => showSlide(index)} />)}
    </div>
  </section>;
}

export function Home({ area, onLocation, onMessages, onNotifications, onVehicle, onFilters, onArea }: CatalogActions & {
  area: string; onLocation: () => void; onMessages: () => void; onNotifications: () => void;
}) {
  const [query, setQuery] = useState("");
  return <>
    <Hero title="Find your ride" location={<LocationButton area={area} onClick={onLocation} />}
      action={<div className="hero-action-pill" role="group" aria-label="Home actions">
        <IconButton name="chat" label="Messages" onClick={onMessages} />
        <IconButton name="bell" label="Notifications" onClick={onNotifications} />
      </div>} />
    <div className="sheet">
      <SearchBar query={query} onQuery={setQuery}
        onSubmit={() => { location.assign(catalogHref({ ...emptyFilters, query, area })); }} onFilters={onFilters} />
      <FeaturedPartnerCarousel />
      <div className="discovery">
        <section aria-label="Browse by category">
          <SectionHead title="Browse by category" />
          <div className="category-list">{categories.map(({ value, label, icon }) =>
            <a key={label} className="category" href={catalogHref({ ...emptyFilters, category: value, area })}><Icon name={icon} />{label}</a>)}</div>
        </section>
        <button type="button" className="pickup-card" onClick={onArea}>
          <span className="mini-map" aria-hidden="true"><Icon name="pin" /></span>
          <span><strong>Find cars near you</strong><small>Browse by pickup area</small></span>
          <span className="arrow"><Icon name="right" /></span>
        </button>
      </div>
      <section aria-label="Featured cars">
        <SectionHead title="Featured cars"><a className="text-link" href="/cars/">See all <Icon name="arrow" /></a></SectionHead>
        <div className="vehicle-grid home-vehicles">{vehicles.map((car) => <VehicleCard key={car.id} car={car} onOpen={onVehicle} />)}</div>
      </section>
      <dl className="stats" aria-label="Sample figures from the proposed design">
        <div><dt>Cars</dt><dd>11+</dd></div><div><dt>Partners</dt><dd>4</dd></div>
        <div><dt>Bookings</dt><dd>5+</dd></div><div><dt>Customers</dt><dd>14+</dd></div>
      </dl>
    </div>
  </>;
}

export function Cars({ filters, view, onChange, onSort, onLayout, onVehicle, onFilters, onArea }: CatalogActions & {
  filters: Filters; view: View; onChange: (filters: Filters) => void; onSort: () => void; onLayout: () => void;
}) {
  const { query, category, partner, area, available, sort } = filters;
  const filtered = Boolean(category || partner || area || available || sort);
  const cars = filterCars(filters);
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
          {partners.map((name) => <Chip key={name} label={name} pressed={partner === name} onClick={() => onChange({ ...filters, partner: name })} />)}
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
        </div> : <Empty title="No cars found">Try another name, pickup area or filter.</Empty>}
      </section>
    </div>
  </>;
}
