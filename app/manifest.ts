import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Sakyan",
    short_name: "Sakyan",
    description: "Browse local car rentals in Davao and manage your bookings.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f3f8",
    theme_color: "#4830ad",
    lang: "en",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
