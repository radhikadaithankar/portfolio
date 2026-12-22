import Link from "next/link";
import { education, roles, toolkit } from "@/data/site";
import styles from "./Experience.module.css";

export function Experience() {
  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title">Experience</h2>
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
              <p>{role.contribution}</p>
              <ul>
                {role.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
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

      <h2>Education</h2>
      <ul>
        {education.map((item) => (
          <li key={item.degree} className={styles.row}>
            <p className={styles.period}>{item.period}</p>
            <h3>{item.degree}</h3>
            <p>
              {item.school}, {item.place}
            </p>
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <dl className={styles.skills}>
        {toolkit.map((set) => (
          <div key={set.group}>
            <dt>{set.group}</dt>
            <dd>
              <ul>
                {set.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
