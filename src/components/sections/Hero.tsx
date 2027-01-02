import Image from "next/image";
import Link from "next/link";
import { currentRole, identity, portrait, positioning } from "@/data/site";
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
          className={styles.portrait}
          src={portrait.src}
          alt={identity.fullName}
          width={portrait.size}
          height={portrait.size}
          sizes="(max-width: 900px) 5.5rem, 7.5rem"
        />
        <div className={styles.words}>
          <p className={styles.supporting}>{lead(positioning.supporting)}</p>
          <p className={styles.actions}>
            <Link className="button primary" href="#projects">
              See my work
            </Link>
            <Link className="button" href="#about">
              Read my story
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
