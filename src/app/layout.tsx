import type { Metadata, Viewport } from "next";
import { Ysabeau } from "next/font/google";
import "./globals.css";
import { identity } from "@/data/site";
import { siteOrigin, siteTitle, siteDescription, socialImage } from "@/lib/seo";
import { defaultSilk, silks, silkStorageKey } from "@/data/silks";

const ysabeau = Ysabeau({
  variable: "--font-body",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Runs before first paint, so a saved colour or motion choice never flashes. */
const applyPreferences = `(()=>{const d=document.documentElement.dataset;let m,s;try{m=localStorage.getItem("portfolio-motion-v1");s=localStorage.getItem("${silkStorageKey}")}catch{}d.motion=m==="reduce"||m!=="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches?"reduce":"full";if(${JSON.stringify(silks.map((silk) => silk.id))}.includes(s))d.silk=s})()`;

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
  themeColor: "#062f31",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-silk={defaultSilk}
      suppressHydrationWarning
      className={ysabeau.variable}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyPreferences }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
