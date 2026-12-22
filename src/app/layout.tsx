import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import { identity } from "@/data/site";
import { siteOrigin, siteTitle, siteDescription, socialImage } from "@/lib/seo";

const instrumentSans = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

/** Runs before first paint, so a saved motion choice applies from the start. */
const applyMotion = `(()=>{let m;try{m=localStorage.getItem("portfolio-motion-v1")}catch{}document.documentElement.dataset.motion=m==="reduce"||m!=="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"reduce":"full"})()`;

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  icons: { icon: "/icon.svg" },
  title: siteTitle,
  description: siteDescription,
  authors: [{ name: identity.fullName, url: siteOrigin }],
  creator: identity.fullName,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: identity.fullName,
    url: siteOrigin,
    locale: "en_IN",
    images: [socialImage],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [socialImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={instrumentSans.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyMotion }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
