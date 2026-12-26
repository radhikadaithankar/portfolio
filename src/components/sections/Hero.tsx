import Image from "next/image";
import Link from "next/link";
import {
  company,
  currentRole,
  identity,
  portrait,
  positioning,
  school,
} from "@/data/site";
import { lead } from "@/lib/typography";
import { HeroScreens } from "../HeroScreens";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <>
      <section id="top" className={styles.hero}>
        <h1 className="lit">{identity.fullName}</h1>
        <p className={styles.role}>{currentRole.title}</p>
        <p className={styles.statement}>{positioning.statement}</p>
        <HeroScreens />
      </section>
      <section className={styles.intro} aria-label="Introduction">
        <Image
          className={`reveal ${styles.portrait}`}
          src={portrait.src}
          alt={identity.fullName}
          width={portrait.size}
          height={portrait.size}
          sizes="(max-width: 900px) 5.5rem, 7.5rem"
        />
        <p className={`reveal ${styles.supporting}`}>
          {lead(positioning.supporting)}
        </p>
        <div className={`reveal ${styles.facts}`}>
          <dl>
            <div>
              <dt>Founder</dt>
              <dd>{company.name}</dd>
            </div>
            <div>
              <dt>{currentRole.title}</dt>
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
