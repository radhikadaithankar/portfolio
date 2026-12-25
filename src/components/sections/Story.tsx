import Link from "next/link";
import { journey } from "@/data/journey";
import { prose, tidy } from "@/lib/typography";
import { StoryScene } from "../StoryScene";
import styles from "./Story.module.css";

export function Story() {
  return (
    <section id="about" className={styles.story} aria-labelledby="story-title">
      <header className={styles.head}>
        <h2 id="story-title" className="unveil">
          My story
        </h2>
        <p className="reveal">
          A computer science classroom. A move to London. Bakery and restaurant
          shifts. A school back home. Each gave me a different reason to build.
        </p>
      </header>
      <ol>
        {journey.map((chapter) => (
          <li key={chapter.id} className={styles.chapter}>
            <div className={`reveal ${styles.picture}`}>
              <div className={styles.frame}>
                <StoryScene id={chapter.id} />
              </div>
              <p>
                <strong>{chapter.place}</strong>
                <span>{chapter.period}</span>
              </p>
            </div>
            <div className={styles.text}>
              <h3 className="reveal">{tidy(chapter.title)}</h3>
              {chapter.paragraphs.map((paragraph) => (
                <p key={paragraph} className="reveal">
                  {prose(paragraph)}
                </p>
              ))}
              <p className={`reveal ${styles.note}`}>{tidy(chapter.note)}</p>
              <p className="reveal">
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
      </ol>
      <div className={styles.away}>
        <h3 className="reveal">There’s more than one version of me.</h3>
        <p className="reveal">
          I love dancing. I also like cooking, trying new recipes, travelling
          and design. A day can take me from a machine learning problem to a
          school poster, then into the kitchen to try something new.
        </p>
      </div>
    </section>
  );
}
