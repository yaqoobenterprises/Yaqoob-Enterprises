import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./brand.css";
import "./design-system.css";
import "./admin-shell.css";
import "./global-polish.css";
import "./responsive.css";
import "./skeleton.css";
import "./stitch.css";
import "./typography.css";
import "./press.css";
import { PageTracker } from "@/components/page-tracker";
import { SITE_URL } from "@/lib/env";

// Public pages. Variable weight (400-850) and width (100-125).
const pressFont = localFont({
  src: "./fonts/archivo-latin.woff2",
  weight: "400 850",
  display: "swap",
  variable: "--font-press",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

// Admin only, so these are not preloaded on public pages.
const bodyFont = Inter({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

const headingFont = Manrope({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
});

const homeTitle = "Yaqoob Enterprises | Printing & Photocopy, Karachi";
const description = "Printing, photocopying, notes, passport photos and NADRA e-Sahulat at Yaqoob Enterprises in Akhtar Colony, Karachi.";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    applicationName: "Yaqoob Enterprises",
    title: {
      default: homeTitle,
      template: "%s | Yaqoob Enterprises",
    },
    description,
    keywords: [
      "Printing in Akhtar Colony",
      "Photocopy shop Akhtar Colony",
      "Photocopy near me",
      "Printing near me",
      "Color printing Akhtar Colony",
      "Color photocopy Akhtar Colony",
      "Black and white printing Akhtar Colony",
      "Notes printing Akhtar Colony",
      "School notes printing",
      "College notes printing",
      "University notes printing",
      "Bulk printing Akhtar Colony",
      "Bulk photocopying Akhtar Colony",
      "Office printing Akhtar Colony",
      "Photo printing Akhtar Colony",
      "Passport size photos Karachi",
      "NADRA e-Sahulat Akhtar Colony",
      "NADRA biometric Akhtar Colony",
      "Biometric verification Akhtar Colony",
      "Vehicle biometric transfer Karachi",
      "FBR sales tax biometric Karachi",
      "PSW biometric Karachi",
      "Yaqoob Enterprises Karachi",
      "Sector B Akhtar Colony Karachi",
      "Near Jamia Masjid Muhammadi",
    ],
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    verification: {
      google: "W-UmHqy2sJyd2xbsdPdPeqJLOhLS2cf_aszWJf15aMk",
    },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: "Yaqoob Enterprises",
      url: "/",
      title: homeTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: homeTitle,
      description,
    },
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body id="page-top" className={`${pressFont.variable} ${bodyFont.variable} ${headingFont.variable}`}>
        <PageTracker />
        {children}
      </body>
    </html>
  );
}
