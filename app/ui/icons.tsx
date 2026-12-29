const paths = {
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" />,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></>,
  car: <><path d="m5 10 1.7-4.5A2.3 2.3 0 0 1 8.8 4h6.4a2.3 2.3 0 0 1 2.1 1.5L19 10M5 18v2m14-2v2M7.5 14h1m7 0h1"/><rect x="3" y="10" width="18" height="8" rx="2"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h6m-6 3h4"/></>,
  profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/></>,
  chat: <><path d="M20 16a2 2 0 0 1-2 2H8l-5 3V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM8 10h8m-8 4h5"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9s18 2 18 0-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  star: <path d="m12 2 3.1 6.3 7 .9-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-.9z" />,
  down: <><path d="m6 9 6 6 6-6"/></>,
  right: <><path d="m9 6 6 6-6 6"/></>,
  left: <path d="m14 6-6 6 6 6" />,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
  plus: <path d="M12 5v14M5 12h14" />,
  filters: <><path d="M4 7h8m4 0h4M4 12h3m4 0h9M4 17h11m4 0h1M12 5v4m-5 1v4m8 1v4"/></>,
  manual: <><path d="M6 6v12m6-12v12m6-12v6H6"/><circle cx="6" cy="5" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="18" cy="5" r="1"/><circle cx="6" cy="19" r="1"/><circle cx="12" cy="19" r="1"/></>,
  automatic: <><path d="M4 9a8 8 0 0 1 14-3l2 2m0-5v5h-5m5 7a8 8 0 0 1-14 3l-2-2m0 5v-5h5"/></>,
  electric: <><path d="m13 2-8 12h6l-1 8 9-12h-6z"/></>,
  fuel: <><path d="M3 21h12M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M5 10h9m0 2h2a2 2 0 0 1 2 2v3a2 2 0 0 0 4 0v-6l-4-4"/></>,
  check: <><path d="m5 12 4 4L19 6"/></>,
  sort: <><path d="M4 7h10m-10 5h7m-7 5h4m10-10v10m-3-3 3 3 3-3"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11m-16-12h1m-1 6h1m-1 6h1"/></>,
  refresh: <><path d="M20 5v5h-5m5 0a8 8 0 1 0 .1 5"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  clock: <><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></>,
  cancel: <><circle cx="12" cy="12" r="8"/><path d="m6.5 17.5 11-11"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  phone: <><path d="M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2c-3-1.4-4.6-3-6-6l2-2z"/></>,
  role: <><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M9 6V4h6v2m0 7h3m-3 3h3M6 17c.2-3 5.8-3 6 0"/><circle cx="9" cy="12" r="1.3"/></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m8 12 3 3 5-6"/></>,
  moon: <><path d="M20.9 13.4A9 9 0 1 1 10.6 3.1a7 7 0 0 0 10.3 10.3Z"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/></>,
};

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
