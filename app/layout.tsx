import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Your energy | Solar & EV",
  description: "Demo dashboard for home solar, battery storage and EV charging.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
