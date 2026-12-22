"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./SiteHeader.module.css";

const links = [
  { href: "/#projects", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#about", label: "Story" },
  { href: "https://cv.radhikakd.com/", label: "CV", external: true },
  { href: "/#contact", label: "Contact" },
];

/** See-through at the top of the page. After that, solid in the colour of what it covers. */
export function SiteHeader() {
  const [overSilk, setOverSilk] = useState(true);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const cloths = [...document.querySelectorAll(".on-silk")];
    function update() {
      setAtTop(window.scrollY < 48);
      setOverSilk(
        cloths.some((cloth) => {
          const box = cloth.getBoundingClientRect();
          return box.top <= 36 && box.bottom > 36;
        }),
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
      className={styles.header}
      data-over-silk={overSilk || undefined}
      data-at-top={atTop || undefined}
    >
      <Link href="/" className={styles.name}>
        Radhika Daithankar
      </Link>
      <nav aria-label="Main">
        <ul>
          {links.map((link) => (
            <li key={link.label}>
              {link.external ? (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link href={link.href}>{link.label}</Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
