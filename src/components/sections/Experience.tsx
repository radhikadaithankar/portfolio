import Link from "next/link";
import type { CSSProperties } from "react";
import { education, roles } from "@/data/site";
import { OpenOnHash } from "../OpenOnHash";
import { Toolkit } from "../Toolkit";
import styles from "./Experience.module.css";

const first = 2017;
const today = new Date();
const thisMonth: [number, number] = [today.getFullYear(), today.getMonth() + 1];
const years = Array.from(
  { length: thisMonth[0] - first + 1 },
  (_, i) => first + i,
);
const at = ([year, month]: [number, number], end = 0) =>
  ((year - first + (month - 1 + end) / 12) / years.length) * 100;
/** Where a bar sits, and which side of it has room for the dates. */
const bar = (from: [number, number], to: [number, number] = thisMonth) => ({
  "data-dates": at(from) < 50 ? "after" : "before",
  style: { "--from": `${at(from)}%`, "--to": `${at(to, 1)}%` } as CSSProperties,
});

export function Experience() {
  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <OpenOnHash />
      <h2 id="experience-title">Where I’ve worked and studied</h2>
      <div className={styles.loom}>
        <div className={styles.years} aria-hidden="true">
          {years.map((year) => (
            <span key={year}>{year}</span>
          ))}
        </div>
        {roles.map((role, index) => (
          <details
            key={`${role.company}-${role.period}`}
            name="experience"
            className={styles.row}
            open={index === 0}
          >
            <summary>
              <span className={styles.label}>
                <strong>{role.title}</strong>
                <span>
                  {[role.company, role.location].filter(Boolean).join(", ")}
                </span>
              </span>
              <span className={styles.bar} {...bar(role.from, role.to)}>
                <i data-current={role.current || undefined} />
                <span>{role.period}</span>
              </span>
            </summary>
            <div className={styles.detail}>
              {role.id && <span id={role.id} className={styles.anchor} />}
              <p className={styles.contribution}>{role.contribution}</p>
              <div>
                <ul>
                  {role.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                {role.impact?.trim() && <p>{role.impact}</p>}
                <p className="note">{role.tags.join(", ")}</p>
                {role.current && (
                  <p>
                    <Link href="/work/school-platform">
                      See what I built for the school
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </details>
        ))}
        {education.map((item) => (
          <div key={item.degree} className={styles.row} data-study>
            <div className={styles.summary}>
              <span className={styles.label}>
                <strong>{item.degree}</strong>
                <span>
                  {item.school}, {item.place}
                </span>
              </span>
              <span className={styles.bar} {...bar(item.from, item.to)}>
                <i />
                <span>{item.period}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
      <Toolkit />
    </section>
  );
}
