import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./trip.css";
import "leaflet/dist/leaflet.css";

export const metadata: Metadata = {
  title: "Our Himachal Journey ❄️",
  description: "Mumbai to Shimla with 8 friends: our journey, memories and snowy masti.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-sky-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
