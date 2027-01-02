import type { CSSProperties } from "react";
import Link from "next/link";
import { journey } from "@/data/journey";
import { prose, tidy } from "@/lib/typography";
import { opening } from "@/lib/story-stops";
import { StoryScene } from "../StoryScene";
import { StoryTrack } from "../StoryTrack";
import styles from "./Story.module.css";

export function Story() {
  return (
    <section id="about" className={styles.story} aria-labelledby="story-title">
      <header className={styles.head}>
        <h2 id="story-title" className="unveil">
          My story
        </h2>
        <p>
          A computer science classroom. A move to London. Bakery and restaurant
          shifts. A school back home. Each gave me a different reason to build.
          The dates and job titles are in{" "}
          <a
            href="https://cv.radhikakd.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            my CV
          </a>
          .
        </p>
      </header>
      <StoryTrack>
        {journey.map((chapter, index) => (
          <li key={chapter.id} className={styles.chapter}>
            <div className={styles.picture} data-picture style={opening(index)}>
              <div className={styles.frame}>
                <StoryScene id={chapter.id} />
              </div>
              <p>
                <strong>{chapter.place}</strong>
                <span>{chapter.period}</span>
              </p>
            </div>
            <div
              className={styles.text}
              data-text
              style={{ "--row": index + 1 } as CSSProperties}
            >
              <h3>{tidy(chapter.title)}</h3>
              {chapter.paragraphs.map((paragraph) => (
                <p key={paragraph}>{prose(paragraph)}</p>
              ))}
              <p className={styles.note}>{tidy(chapter.note)}</p>
              <p>
                {chapter.link.href.startsWith("http") ? (
                  <a
                    href={chapter.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {chapter.link.label}
                  </a>
                ) : (
                  <Link href={chapter.link.href}>{chapter.link.label}</Link>
                )}
              </p>
            </div>
          </li>
        ))}
      </StoryTrack>
      <div className={styles.away}>
        <h3>There’s more than one version of me.</h3>
        <p>
          I love dancing. I also like cooking, trying new recipes, travelling
          and design. A day can take me from a machine learning problem to a
          school poster, then into the kitchen to try something new.
        </p>
      </div>
    </section>
  );
}
