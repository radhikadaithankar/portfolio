import Link from "next/link";
import { company, identity, positioning, school } from "@/data/site";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section id="top" className={styles.hero}>
      <h1>{identity.fullName}</h1>
      <p className={styles.statement}>{positioning.statement}</p>
      <div className={styles.detail}>
        <p>{positioning.supporting}</p>
        <dl>
          <div>
            <dt>Founder</dt>
            <dd>{company.name}</dd>
          </div>
          <div>
            <dt>Managing Director</dt>
            <dd>{school.name}</dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>{identity.location}</dd>
          </div>
        </dl>
      </div>
      <div className={styles.actions}>
        <Link className="button primary" href="#contact">
          Get in touch
        </Link>
        <a
          className="button"
          href="https://cv.radhikakd.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          View CV
        </a>
      </div>
    </section>
  );
}
