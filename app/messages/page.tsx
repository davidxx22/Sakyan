import type { Viewport } from "next";
import SakyanApp from "../ui/sakyan-app";

export const metadata = { title: "Messages" };
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function Page() {
  return <SakyanApp screen="messages" />;
}
