import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shyft | Websites for local businesses",
  description:
    "A guided website builder for local service businesses. Answer simple questions, get a site that feels like yours.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf9f6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} ${anton.variable} antialiased`}
    >
      <body className="min-h-screen bg-canvas-cream font-sans text-ink">{children}</body>
    </html>
  );
}
