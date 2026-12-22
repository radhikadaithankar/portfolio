import Link from "next/link";
import { company, identity, positioning, school } from "@/data/site";
import { HeroScreens } from "../HeroScreens";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <>
      <section id="top" className={styles.hero}>
        <h1 className="lit">{identity.fullName}</h1>
        <p className={styles.statement}>{positioning.statement}</p>
        <HeroScreens />
      </section>
      <section className={styles.intro} aria-label="Introduction">
        <p className={styles.supporting}>{positioning.supporting}</p>
        <div className={styles.facts}>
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
          <div className={styles.actions}>
            <Link className="button primary" href="#projects">
              See my work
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
        </div>
      </section>
    </>
  );
}
