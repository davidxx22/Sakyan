import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "../styles.css";

export const metadata: Metadata = {
  title: { default: "Sakyan · Car rentals in Davao", template: "%s · Sakyan" },
  description: "Browse cars and manage bookings with Sakyan.",
  applicationName: "Sakyan",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/assets/sakyan-mark.png",
    apple: "/icons/apple-touch.png",
  },
  appleWebApp: { capable: true, title: "Sakyan", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#425acf", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
