"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./SiteHeader.module.css";

const links = [
  { href: "/#projects", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#about", label: "My story" },
  { href: "https://cv.radhikakd.com/", label: "CV", external: true },
  { href: "/#contact", label: "Get in touch", lead: true },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      // The links are about to be hidden, so focus goes back to the button.
      menuButton.current?.focus();
    };
    const onPress = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  return (
    <header ref={header} className={styles.header}>
      <Link href="/" className={styles.name} prefetch={false}>
        Radhika Daithankar
      </Link>
      <nav id="site-menu" aria-label="Main" data-open={open || undefined}>
        <ul onClick={() => setOpen(false)}>
          {links.map((link) => (
            <li key={link.label}>
              {link.external ? (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link href={link.href} data-lead={link.lead} prefetch={false}>
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.tools}>
        <ThemeToggle />
        <button
          type="button"
          ref={menuButton}
          className={`needs-script ${styles.menu}`}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
