import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found | Radhika Daithankar",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className={styles.page}>
        <h1 className="lit">This page isn’t here.</h1>
        <p>
          The link may be old. <Link href="/#projects">See the projects</Link>{" "}
          or <Link href="/">go to the homepage</Link>.
        </p>
      </main>
    </>
  );
}
