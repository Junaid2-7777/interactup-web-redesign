import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Shell from "@/components/core/Shell";
import { SITE_URL } from "@/lib/url";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

const title = "InteractUp — Where nervous talkers become national leaders";
const description =
  "InteractUp is a registered national youth NGO. 5,000+ students and young professionals across 45+ campuses learn to speak, lead, build and belong through competitions, leadership programmes, entrepreneurship and international youth summits.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s — InteractUp" },
  description,
  keywords: [
    "InteractUp", "youth NGO India", "public speaking", "student leadership", "impromptu debate", "university immersion program",
    "youth summit", "campus chapters", "student community India", "entrepreneurship",
  ],
  openGraph: {
    type: "website",
    siteName: "InteractUp",
    title,
    description,
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "InteractUp: Speak Up." }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08080a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`no-js ${bricolage.variable} ${instrument.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
