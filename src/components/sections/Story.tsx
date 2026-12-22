import Link from "next/link";
import { journey } from "@/data/journey";
import styles from "./Story.module.css";

export function Story() {
  return (
    <section id="about" className={styles.story} aria-labelledby="story-title">
      <div className={styles.side}>
        <h2 id="story-title">About me</h2>
        <p>
          A computer science classroom. A move to London. Bakery and restaurant
          shifts. A school back home. Each gave me a different reason to build.
        </p>
        <p>
          I love dancing. I also like cooking, trying new recipes, travelling
          and design. A day can take me from a machine learning problem to a
          school poster, then into the kitchen to try something new.
        </p>
      </div>
      <div>
        {journey.map((chapter, index) => (
          <details key={chapter.id} name="story" open={index === 0}>
            <summary>
              <h3>{chapter.title}</h3>
              <span>{chapter.place}</span>
              <span>{chapter.period}</span>
            </summary>
            <div className={styles.text}>
              {chapter.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className={styles.note}>{chapter.note}</p>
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
          </details>
        ))}
      </div>
    </section>
  );
}
