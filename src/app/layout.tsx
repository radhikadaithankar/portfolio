import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { identity } from "@/data/site";
import {
  absoluteUrl,
  siteOrigin,
  siteTitle,
  siteDescription,
  socialImage,
} from "@/lib/seo";

const geist = Geist({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

/** Runs before first paint, so saved motion and theme choices apply from the start. */
const applyPreferences = `(()=>{const d=document.documentElement.dataset;let m;try{m=localStorage.getItem("portfolio-motion-v1")}catch{}const t=(document.cookie.match(/(?:^|; )theme=(light|dark)/)||[])[1];d.motion=m==="reduce"||m!=="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"reduce":"full";d.theme=t==="light"?"light":"dark"})()`;

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: siteTitle,
  description: siteDescription,
  authors: [{ name: identity.fullName, url: absoluteUrl("/") }],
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
    url: absoluteUrl("/"),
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
  themeColor: "#080d10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme="dark"
      suppressHydrationWarning
      className={geist.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyPreferences }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
