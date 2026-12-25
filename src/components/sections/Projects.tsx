import Link from "next/link";
import {
  moreCode,
  projects,
  schoolNumbers,
  type Project,
} from "@/data/projects";
import { company, contact, school } from "@/data/site";
import { prose, tidy } from "@/lib/typography";
import { ProjectDemo } from "../ProjectDemo";
import styles from "./Projects.module.css";

const find = (slug: string) =>
  projects.find((project) => project.slug === slug)!;

function About({ project }: { project: Project }) {
  return (
    <div className={styles.about}>
      <h3 className="reveal">
        <Link href={`/work/${project.slug}`}>{tidy(project.title)}</Link>
      </h3>
      <div className="reveal">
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

export function Projects() {
  const compass = find("school-platform");
  return (
    <section id="projects" className={styles.work} aria-labelledby="work-title">
      <div className={styles.intro}>
        <h2 id="work-title" className="unveil">
          Selected work
        </h2>
        <p className="reveal">
          Products, models and machines. Four I built on my own, one in a team.
          Every project has a small demo you can try.
        </p>
      </div>

      <article id="eve-compass" className={styles.compass}>
        <div className={styles.compassTop}>
          <About project={compass} />
          <ProjectDemo kind={compass.visual} />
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
        <p className={`reveal ${styles.more}`}>
          <a href={school.url} target="_blank" rel="noopener noreferrer">
            Visit the school website
          </a>
          <a href={company.url} target="_blank" rel="noopener noreferrer">
            Visit {company.name}
          </a>
        </p>
      </article>

      {projects.slice(1).map((project) => (
        <article key={project.slug} id={project.slug} className={styles.wide}>
          <About project={project} />
          <ProjectDemo kind={project.visual} />
        </article>
      ))}

      <div className={styles.github}>
        <h3 className="reveal">More on GitHub</h3>
        <ul>
          {moreCode.map((repository) => (
            <li key={repository.url} className="reveal">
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
        <p className="reveal">
          <a href={contact.github} target="_blank" rel="me noopener noreferrer">
            Everything on GitHub
          </a>
        </p>
      </div>
    </section>
  );
}
