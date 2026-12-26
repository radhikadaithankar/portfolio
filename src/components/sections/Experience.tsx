import Link from "next/link";
import { education, roles } from "@/data/site";
import { prose } from "@/lib/typography";
import { Skills } from "../Skills";
import styles from "./Experience.module.css";

export function Experience() {
  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title" className="unveil">
        Experience
      </h2>
      <ol>
        {roles.map((role) => (
          <li
            key={`${role.company}-${role.period}`}
            id={role.id}
            className={styles.row}
          >
            <p className={styles.period}>{role.period}</p>
            <div>
              <h3>{role.title}</h3>
              <p className={styles.place}>
                {[role.company, role.location].filter(Boolean).join(", ")}
              </p>
            </div>
            <div className={styles.text}>
              <p>{prose(role.contribution)}</p>
              <ul>
                {role.highlights.map((highlight) => (
                  <li key={highlight}>{prose(highlight)}</li>
                ))}
              </ul>
              {role.impact?.trim() && <p>{role.impact}</p>}
              {role.current && (
                <p>
                  <Link href="/work/school-platform">
                    See what I built for the school
                  </Link>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>

      <h2 className="unveil">Education</h2>
      <ul>
        {education.map((item) => (
          <li key={item.degree} className={`${styles.row} ${styles.school}`}>
            <p className={styles.period}>{item.period}</p>
            <h3>{item.degree}</h3>
            <p className={styles.place}>
              {item.school}, {item.place}
            </p>
          </li>
        ))}
      </ul>

      <h2 className="unveil">Skills</h2>
      <Skills />
    </section>
  );
}
