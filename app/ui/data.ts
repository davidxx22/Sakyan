import type { IconName } from "./icons";

export const routes = {
  home: { label: "Home", icon: "home", href: "/" },
  cars: { label: "Cars", icon: "car", href: "/cars/" },
  bookings: { label: "Bookings", icon: "calendar", href: "/bookings/" },
  profile: { label: "Profile", icon: "profile", href: "/profile/" },
} as const;

export type Screen = keyof typeof routes | "notifications" | "messages";
export type Theme = "light" | "dark";
export const categories = [
  { value: "", label: "All cars", icon: "car" },
  { value: "Automatic", label: "Automatic", icon: "automatic" },
  { value: "Manual", label: "Manual", icon: "manual" },
  { value: "Electric", label: "Electric", icon: "electric" },
  { value: "Diesel", label: "Diesel", icon: "fuel" },
] as const satisfies readonly { value: string; label: string; icon: IconName }[];
export type Category = (typeof categories)[number]["value"];
export type Sort = "" | "low" | "high";
export type View = "grid" | "list";

export type Vehicle = {
  id: string;
  name: string;
  area: string;
  partner: string;
  transmission: "Automatic" | "Manual";
  fuel: "Gasoline" | "Diesel" | "Electric";
  seats: number;
  rate: number;
  demoRating: number;
  available: boolean;
  photo: string;
};

export const vehicles: readonly Vehicle[] = [
  { id: "tucson", name: "Hyundai Tucson", area: "Alejandra Navarro", partner: "Z Car Rental", transmission: "Automatic", fuel: "Gasoline", seats: 5, rate: 3200, demoRating: 4.9, available: true, photo: "/assets/hyundai-tucson.webp" },
  { id: "innova", name: "Innova Silver", area: "Buhangin", partner: "David’s Car", transmission: "Automatic", fuel: "Diesel", seats: 7, rate: 3000, demoRating: 4.8, available: true, photo: "/assets/innova.jpg" },
  { id: "hiace", name: "Toyota Hiace", area: "Alejandra Navarro", partner: "Z Car Rental", transmission: "Manual", fuel: "Diesel", seats: 12, rate: 4500, demoRating: 4.7, available: true, photo: "/assets/toyota-hiace.webp" },
  { id: "ranger", name: "Ford Ranger", area: "Alejandra Navarro", partner: "Z Car Rental", transmission: "Automatic", fuel: "Diesel", seats: 5, rate: 3500, demoRating: 4.8, available: true, photo: "/assets/ford-ranger.webp" },
  { id: "vios-gr-s", name: "Toyota Vios GR-S", area: "Buhangin", partner: "David’s Car", transmission: "Automatic", fuel: "Gasoline", seats: 5, rate: 2200, demoRating: 4.6, available: true, photo: "/assets/toyota-vios-gr-s.webp" },
  { id: "space-star", name: "Mitsubishi Space Star", area: "Buhangin", partner: "David’s Car", transmission: "Automatic", fuel: "Gasoline", seats: 5, rate: 1700, demoRating: 4.5, available: true, photo: "/assets/mitsubishi-space-star.webp" },
];

const archivedVios = { id: "vios", name: "Toyota Vios", area: "Alejandra Navarro" };

export function findBookingVehicle(id: string) {
  return id === archivedVios.id ? archivedVios : vehicles.find((car) => car.id === id);
}

export const city = "Davao City";
export const pickupAreas = [...new Set(vehicles.map(({ area }) => area))];
export const partners = [
  ...new Set(vehicles.map(({ partner }) => partner)),
  "Golden Car Rental", "Lakbay Wheels", "Azel's Cars", "Davao Rentals",
];
export const sorts: readonly { value: Sort; label: string }[] = [
  { value: "", label: "Featured" },
  { value: "low", label: "Price low to high" },
  { value: "high", label: "Price high to low" },
];

export const bookingStatuses = ["All", "Pending", "Active", "Completed", "Cancelled"] as const;
export type BookingTab = (typeof bookingStatuses)[number];
export type BookingStatus = Exclude<BookingTab, "All">;
export type Booking = {
  id: string;
  car: string;
  pickup: string;
  dropoff: string;
  total: number;
  status: BookingStatus;
  created?: string;
};
export const sampleBookings: Booking[] = [
  { id: "SKY-20260521-DA16", car: "vios", pickup: "2026-05-21", dropoff: "2026-05-22", total: 2100, status: "Active" },
  { id: "SKY-20260521-F007", car: "vios", pickup: "2026-05-22", dropoff: "2026-05-23", total: 2100, status: "Cancelled" },
  { id: "SKY-20260521-EDE5", car: "innova", pickup: "2026-06-01", dropoff: "2026-06-02", total: 3100, status: "Cancelled" },
];

export const profile = { name: "David", email: "sub.two@example.com", role: "Customer" };
export type Message = { id: string; partner: string; text: string; created: string };
export type Filters = { query: string; category: Category; partner: string; area: string; available: boolean; sort: Sort };
export const emptyFilters: Filters = { query: "", category: "", partner: "", area: "", available: false, sort: "" };
export const fee = 100;

export const money = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const dateLabel = (date: string) => dateFormat.format(new Date(date));

export function catalogHref(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.partner) params.set("partner", filters.partner);
  if (filters.area) params.set("area", filters.area);
  if (filters.available) params.set("available", "1");
  if (filters.sort) params.set("sort", filters.sort);
  return params.size ? `/cars/?${params}` : "/cars/";
}

export function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const category = categories.find(({ value }) => value === params.get("category"))?.value ?? "";
  const sort = sorts.find(({ value }) => value === params.get("sort"))?.value ?? "";
  return {
    query: (params.get("q") ?? "").slice(0, 120),
    category,
    partner: partners.find((name) => name === params.get("partner")) ?? "",
    area: pickupAreas.find((area) => area === params.get("area")) ?? "",
    available: params.get("available") === "1",
    sort,
  };
}

export function filterCars({ query, category, partner, area, available, sort }: Filters) {
  const search = query.trim().toLocaleLowerCase("en-PH");
  const matches = vehicles.filter((car) =>
    (!search || `${car.name} ${car.area} ${car.partner} ${city}`.toLocaleLowerCase("en-PH").includes(search)) &&
    (!category || car.transmission === category || car.fuel === category) &&
    (!partner || car.partner === partner) && (!area || car.area === area) && (!available || car.available),
  );
  if (sort === "low") matches.sort((a, b) => a.rate - b.rate);
  if (sort === "high") matches.sort((a, b) => b.rate - a.rate);
  return matches;
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function rentalDays(pickup: string, dropoff: string) {
  if (!isDate(pickup) || !isDate(dropoff)) return 0;
  return (Date.parse(dropoff) - Date.parse(pickup)) / 86_400_000;
}

export function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export const storageKeys = {
  bookings: "sakyan-demo-bookings",
  clearedNotifications: "sakyan-cleared-notifications",
  messages: "sakyan-demo-messages",
  seenMessages: "sakyan-seen-messages",
  theme: "sakyan-demo-theme",
  area: "sakyan-demo-area",
} as const;

function isBooking(value: unknown): value is Booking {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && typeof record.total === "number" && Number.isFinite(record.total) &&
    typeof record.car === "string" && Boolean(findBookingVehicle(record.car)) && isDate(record.pickup) && isDate(record.dropoff) &&
    bookingStatuses.some((status) => status !== "All" && status === record.status);
}

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && partners.some((name) => name === record.partner) &&
    typeof record.text === "string" && typeof record.created === "string";
}

function readList<T>(key: string, guard: (value: unknown) => value is T, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const items: unknown = JSON.parse(raw);
    return Array.isArray(items) ? items.filter(guard) : fallback;
  } catch {
    return fallback;
  }
}

export function readBookings(fallback: Booking[] = sampleBookings) {
  return readList(storageKeys.bookings, isBooking, fallback);
}

export function readClearedNotifications(fallback: string[] = []) {
  return readList(storageKeys.clearedNotifications, (id): id is string => typeof id === "string", fallback);
}

export function readMessages(fallback: Message[] = []) {
  return readList(storageKeys.messages, isMessage, fallback);
}

export function readSeenMessages(fallback: string[] = []) {
  return readList(storageKeys.seenMessages, (id): id is string => typeof id === "string", fallback);
}

export function readPreference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function saveLocal(key: string, value: string) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
