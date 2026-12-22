import Image from "next/image";
import type { AppScreen } from "@/data/projects";
import styles from "./ScreenStrip.module.css";

/** A row of app screens to swipe or scroll through. */
export function ScreenStrip({ screens }: { screens: AppScreen[] }) {
  return (
    <figure className={styles.figure}>
      <ul
        className={styles.strip}
        tabIndex={0}
        aria-label="More screens from the app. Scroll sideways to see them all."
      >
        {screens.map((screen) => (
          <li key={screen.src}>
            <span className={styles.phone}>
              <Image
                src={screen.src}
                alt={screen.alt}
                width={600}
                height={1298}
                sizes="(max-width: 700px) 62vw, 260px"
              />
            </span>
            <p>
              <strong>{screen.title}</strong>
              <span>{screen.who}</span>
            </p>
          </li>
        ))}
      </ul>
      <figcaption className="note">
        More of the app, from the same demo accounts.
      </figcaption>
    </figure>
  );
}
