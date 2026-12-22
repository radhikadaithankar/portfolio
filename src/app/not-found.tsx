import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Silk } from "@/components/silk/Silk";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found | Radhika Daithankar",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className={`on-silk ${styles.page}`}>
        <Silk border={84} />
        <h1 data-woven>This page isn’t here.</h1>
        <p>
          The link may be old. <Link href="/#projects">See the projects</Link>{" "}
          or <Link href="/">go to the homepage</Link>.
        </p>
      </main>
    </>
  );
}
