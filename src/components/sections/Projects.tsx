import Link from "next/link";
import type { CSSProperties } from "react";
import {
  moreCode,
  projects,
  schoolDay,
  schoolNumbers,
  schoolSite,
  visionTrack,
  type Project,
} from "@/data/projects";
import { company, contact, school } from "@/data/site";
import { prose, tidy } from "@/lib/typography";
import { SchoolHours } from "../demos/SchoolHours";
import { TrafficWatch } from "../demos/TrafficWatch";
import { ProjectDemo } from "../ProjectDemo";
import { Toolbox } from "../Toolbox";
import styles from "./Projects.module.css";

const find = (slug: string) =>
  projects.find((project) => project.slug === slug)!;

function About({ project }: { project: Project }) {
  return (
    <div className={styles.about}>
      <h3>
        <Link href={`/work/${project.slug}`}>
          {tidy(project.headline ?? project.title)}
        </Link>
      </h3>
      <div>
        <p>{prose(project.summary)}</p>
        {project.resultLine && (
          <p className={styles.result}>{project.resultLine}</p>
        )}
        <p className={styles.more}>
          <Link href={`/work/${project.slug}`}>
            Read about the project
            <span className="sr-only">: {project.title}</span>
          </Link>
          {project.repository && (
            <a
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              View the notebook on GitHub
            </a>
          )}
        </p>
      </div>
    </div>
  );
}

/** A title and summary over a demo as wide as the page. */
function Wide({ project }: { project: Project }) {
  const demo = <ProjectDemo kind={project.visual} />;
  return (
    <article id={project.slug} className={styles.wide}>
      <About project={project} />
      {project.visual === "robot" ? (
        <div className={styles.arm} data-scrub>
          {demo}
        </div>
      ) : (
        demo
      )}
    </article>
  );
}

export function Projects() {
  const compass = find("school-platform");
  return (
    <section id="projects" className={styles.work} aria-labelledby="work-title">
      <div className={styles.intro}>
        <h2 id="work-title" className="unveil">
          Selected work
        </h2>
        <p>
          Products, models and machines. Most of them you can play with right
          here.
        </p>
      </div>

      <article id="eve-compass" className={styles.compass}>
        <div className={styles.compassTop} data-day>
          <div className={styles.first} data-text>
            <About project={compass} />
          </div>
          <div className={styles.phone}>
            <ProjectDemo kind={compass.visual} />
          </div>
          <ol className={styles.day} aria-label="A school day in the app">
            {schoolDay.map((step, index) => (
              <li
                key={step.title}
                data-text
                style={{ "--row": index + 2 } as CSSProperties}
              >
                <p>{step.role}</p>
                <h4>{tidy(step.title)}</h4>
                <p>{prose(step.text)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={`scene ${styles.numbers}`}>
          <dl className={styles.activity}>
            {schoolNumbers.activity.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd className="lit">{item.value}</dd>
              </div>
            ))}
          </dl>
          <dl className={styles.people}>
            {schoolNumbers.people.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="note">{schoolNumbers.period}</p>
        </div>
        <p className={styles.more}>
          <a href={company.url} target="_blank" rel="noopener noreferrer">
            Visit {company.name}
          </a>
        </p>
      </article>

      <article id="school-website" className={styles.wide}>
        <div className={styles.about}>
          <h3>
            <a href={school.url} target="_blank" rel="noopener noreferrer">
              {schoolSite.title}
            </a>
          </h3>
          <div>
            <p>{prose(schoolSite.summary)}</p>
            <p className={styles.more}>
              <a href={school.url} target="_blank" rel="noopener noreferrer">
                Visit the school website
              </a>
            </p>
          </div>
        </div>
        <SchoolHours />
      </article>

      <Wide project={find("panda-manipulator")} />

      <article id="visiontrack" className={styles.beside}>
        <div className={styles.about}>
          <h3>
            <a href={visionTrack.url} target="_blank" rel="noopener noreferrer">
              {visionTrack.headline}
            </a>
          </h3>
          <p>{prose(visionTrack.summary)}</p>
          <p className={styles.more}>
            <a href={visionTrack.url} target="_blank" rel="noopener noreferrer">
              View the code on GitHub
            </a>
          </p>
        </div>
        <TrafficWatch />
      </article>

      <Wide project={find("gesture-wheelchair")} />
      <Wide project={find("image-classification")} />
      <Wide project={find("generative-networks")} />

      <div className={styles.github}>
        <h3>More code</h3>
        <ul>
          {moreCode.map((repository) => (
            <li key={repository.url}>
              <a
                href={repository.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {repository.title}
              </a>
              <p className="note">{prose(repository.description)}</p>
              <p className={styles.tools}>{repository.tools.join(", ")}</p>
            </li>
          ))}
        </ul>
        <p>
          <a href={contact.github} target="_blank" rel="me noopener noreferrer">
            Everything on GitHub
          </a>
        </p>
      </div>

      <div className={styles.made}>
        <h3>What I work with</h3>
        <Toolbox />
      </div>
    </section>
  );
}
