# Sakyan

Sakyan is a Next.js App Router and TypeScript PWA for browsing car rentals in Davao. The four customer screens follow the proposed redesign, using the surviving Sakyan mark, vehicle photos and styles.

## Setup

Use Node.js 20.9 or later and npm.

```sh
npm ci
npm run dev
```

Open [the development app](http://localhost:3000).

## Production preview and installation

```sh
npm run build
npm start
```

Open [the production preview](http://127.0.0.1:4173). The build exports the app and its service worker to `out/`. For deployment, serve that folder at the root of an HTTPS site with directory index support. Serve `/sw.js` with revalidation so browsers can find new releases.

Visit the production app online once. The service worker downloads the app screens and their assets. Open **Profile → Install Sakyan** to check offline readiness and install when the browser offers the prompt. On iPhone or iPad, open the app in Safari and choose **Share → Add to Home Screen**.

The service worker runs in production. On a touch screen, pull down from the top of any Sakyan page and release to check for updates. Sakyan activates a new version when available, then reloads the current page. Saved demo bookings stay in the browser.

## Deploy to Vercel

Import the GitHub repository as a new Vercel project and leave the Root Directory at the repository root. `vercel.json` selects the **Other** preset for static hosting, runs `npm run build`, and serves `out/`. The demo uses local browser storage and requires no environment variables.

After deploying, open the HTTPS deployment URL on your phone. Use **Profile → Install Sakyan** to check that offline access is ready.

## Demo data and assumptions

- The demo catalog includes the Innova from the surviving prototype and five vehicles added with supplied photos. The added vehicles use sample rates and specs, with each partner’s existing pickup area. The white Toyota Vios is archived and its details are available in existing bookings. The Cars screen reports the actual count of matching demo listings.
- Use transparent vehicle cutouts for featured partner ads so the banner artwork shows around each car.
- Vehicle cards use fixed sample star ratings. Golden Car Rental, Lakbay Wheels, Azel's Cars and Davao Rentals are sample partners with supplied logos and no demo vehicles assigned yet.
- Search matches vehicle names, partner names and pickup areas. Pickup areas are selected from the catalog. The demo uses whole rental days, a ₱100 service fee and a Pending status for newly saved bookings.
- Bookings, message drafts, pickup-area preferences and appearance are stored in the current browser. Chats previews the latest draft or sample reply for each partner and can be searched by partner name or message text. Opening a sample conversation marks it read on this device, and tapping a partner shortcut opens the draft composer. Notifications groups sample rental updates and new demo bookings by date. Swipe left until **Clear** is fully exposed and release to dismiss one notice, or use **Clear all** to dismiss the entire list. Dismissals are saved on this device. Partner registration remains a coming-soon screen.
- The surviving files contained no backend configuration. Live inventory, authentication and account editing, payments, booking approval, partner delivery of messages and push notifications require integrations. Demo bookings and message drafts stay on the device.
- Offline, the app screens, local search, saved booking details, demo booking creation, notifications and drafts remain usable. An offline banner and the Messages page explain connection limits. Uncached pages show a fallback with a link back to Sakyan.

## Verification

| Check | Result |
| --- | --- |
| TypeScript and production build | Passed. Next.js exported all four routes and the manifest. The service worker precaches the app shell and its assets. |
| Responsive layouts | All four routes fit 320px and 390px mobile viewports. All four desktop routes were checked at 1440px. |
| Core flows | Chromium checks passed for search, filters, sorting, list view, booking date validation, storage error recovery, booking creation and details, notifications, message drafts and persisted appearance. |
| Offline | Passed with the preview server stopped and Chromium offline. All four routes, a search deep link, reload, local records, new demo booking creation and the fallback page worked. |
| Install eligibility | Chromium reported zero installability errors. The manifest, icon sizes, production service worker and standalone display configuration passed. Native OS installation and iOS installation remain unverified. |
