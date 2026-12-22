import Link from "next/link";
import { notebooks, projects, type Project } from "@/data/projects";
import { company, contact, school } from "@/data/site";
import { ProjectDemo } from "../ProjectDemo";
import { SchoolCloth } from "../demos/SchoolCloth";
import styles from "./Projects.module.css";

const find = (slug: string) =>
  projects.find((project) => project.slug === slug)!;

function About({ project }: { project: Project }) {
  return (
    <div className={styles.about}>
      <h3>
        <Link href={`/work/${project.slug}`}>{project.shortTitle}</Link>
      </h3>
      <div>
        <p>{project.summary}</p>
        {project.resultLine && (
          <p className={styles.result}>{project.resultLine}</p>
        )}
        <p className={styles.more}>
          <Link href={`/work/${project.slug}`}>
            Read about the project
            <span className="sr-only">: {project.shortTitle}</span>
          </Link>
          {project.repository && (
            <a
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              See the notebook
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
        <h2 id="work-title">
          From a <Link href="#eve-compass">school app</Link> teachers and
          parents use every day to a{" "}
          <Link href="#panda-manipulator">robot arm</Link> that draws on its
          own, I build things end to end: the model, the interface and the
          workflow around it.
        </h2>
        <p>
          Now I do it through {company.name}, starting with problems I can see
          up close. Everything below is yours to play with.
        </p>
      </div>

      <article id="eve-compass" className={styles.compass}>
        <div className={styles.compassTop}>
          <About project={compass} />
          <ProjectDemo kind={compass.visual} />
        </div>
        <SchoolCloth />
        <p className={styles.measured}>{compass.caseStudy?.measurableResult}</p>
        <p className={styles.more}>
          <a href={school.url} target="_blank" rel="noopener noreferrer">
            Visit the school website
          </a>
          <a href={company.url} target="_blank" rel="noopener noreferrer">
            Visit {company.name}
          </a>
        </p>
      </article>

      {["panda-manipulator", "gesture-wheelchair"].map((slug) => (
        <article key={slug} id={slug} className={styles.wide}>
          <About project={find(slug)} />
          <ProjectDemo kind={find(slug).visual} />
        </article>
      ))}

      <div className={styles.pair}>
        {["image-classification", "generative-networks"].map((slug) => (
          <article key={slug} id={slug}>
            <ProjectDemo kind={find(slug).visual} />
            <About project={find(slug)} />
          </article>
        ))}
      </div>

      <div className={styles.notebooks}>
        <h3>Notebooks</h3>
        <ul>
          {notebooks.map((notebook) => (
            <li key={notebook.url}>
              <a href={notebook.url} target="_blank" rel="noopener noreferrer">
                {notebook.title}
              </a>
              <p className="note">{notebook.description}</p>
            </li>
          ))}
          <li>
            <a
              href={contact.github}
              target="_blank"
              rel="me noopener noreferrer"
            >
              Everything on GitHub
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
