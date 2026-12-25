import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectDemo } from "@/components/ProjectDemo";
import { ProjectVideo } from "@/components/ProjectVideo";
import { ScreenStrip } from "@/components/ScreenStrip";
import { SiteHeader } from "@/components/SiteHeader";
import { StructuredData } from "@/components/StructuredData";
import { Contact } from "@/components/sections/Contact";
import { projects, type Project, type ProjectDetail } from "@/data/projects";
import { company, school } from "@/data/site";
import { absoluteUrl, projectStructuredData, socialImageFor } from "@/lib/seo";
import { noBreak, prose, tidy } from "@/lib/typography";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return { title: "Project not found" };
  // Search results cut descriptions at about 160 characters.
  const full = [project.summary, project.resultLine].filter(Boolean).join(" ");
  const description = full.length <= 165 ? full : project.summary;
  const socialImage = socialImageFor(project.slug, project.title);
  return {
    title: `${project.title} | Radhika Daithankar`,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} | Radhika Daithankar`,
      description,
      url: absoluteUrl(`/work/${project.slug}`),
      siteName: "Radhika Daithankar",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Radhika Daithankar`,
      description,
      images: [socialImage.url],
    },
  };
}

/** Copy in the data files separates paragraphs with a blank line. */
function Paragraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => <p key={paragraph}>{prose(paragraph)}</p>);
}

function Details({ items }: { items: ProjectDetail[] }) {
  return items.map((item) => (
    <div key={item.title} className={`reveal ${styles.detail}`}>
      <h3>{item.title}</h3>
      <p>{prose(item.text)}</p>
    </div>
  ));
}

function Scope({ project }: { project: Project }) {
  return (
    <ul className={styles.scope}>
      {project.scope.map((item) => (
        <li key={item}>{prose(item)}</li>
      ))}
    </ul>
  );
}

function StudyStory({ project }: { project: Project }) {
  return (
    <>
      <section className="reveal">
        <h2>{project.question}</h2>
        <p>{prose(project.approach)}</p>
        <Scope project={project} />
      </section>
      <section className="reveal">
        <h2>How it works</h2>
        <Details items={project.details} />
      </section>
      <section className="reveal">
        <h2>{project.delivery.title}</h2>
        <p>{prose(project.delivery.text)}</p>
      </section>
    </>
  );
}

/** Unfilled fields stay undefined in the data and never show as blanks. */
function ProductStory({ project }: { project: Project }) {
  const study = project.caseStudy!;
  return (
    <>
      {study.problem && (
        <section className="reveal">
          <h2>The problem</h2>
          <Paragraphs text={study.problem} />
        </section>
      )}
      <section className="reveal">
        <h2>What I built</h2>
        <p>{prose(project.approach)}</p>
        <Scope project={project} />
        <Details items={project.details} />
      </section>
      {study.aiAssistant && (
        <section className="reveal">
          <h2>How the AI assistant works</h2>
          <Details items={study.aiAssistant} />
        </section>
      )}
      {(study.results || study.measurableResult) && (
        <section className="reveal">
          <h2>Results</h2>
          {study.results && <p>{prose(study.results)}</p>}
          {study.measurableResult && <p>{prose(study.measurableResult)}</p>}
        </section>
      )}
      {study.privacyAndSafety && (
        <section className="reveal">
          <h2>Privacy and safety</h2>
          <Paragraphs text={study.privacyAndSafety} />
        </section>
      )}
    </>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const context = [project.year, project.context].filter(Boolean).join(", ");

  return (
    <>
      <StructuredData data={projectStructuredData(project)} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <article>
          <header className={styles.head}>
            <Link href="/#projects">All work</Link>
            <h1 className="lit">{tidy(project.title)}</h1>
            <p>{tidy(project.caseStudy?.oneLiner ?? project.summary)}</p>
          </header>
          <div className={styles.demo}>
            <div
              className={
                project.visual === "school" ? styles.narrow : undefined
              }
            >
              <ProjectDemo kind={project.visual} lead />
            </div>
            {project.screens && <ScreenStrip screens={project.screens} />}
          </div>
          <div className={styles.body}>
            <aside className={styles.side} aria-label="Project facts">
              <div className={project.media ? undefined : styles.stay}>
                {project.resultLine && (
                  <p className={styles.result}>{project.resultLine}</p>
                )}
                <div>
                  <h2>My contribution</h2>
                  <p>{prose(project.contribution)}</p>
                </div>
                <div>
                  <h2>
                    {project.category === "Product"
                      ? "Focus"
                      : "Tools and concepts"}
                  </h2>
                  <p>{project.tools.join(", ")}</p>
                </div>
                {context && (
                  <div>
                    <h2>Context</h2>
                    <p>
                      {context.split(" · ").map((part) => (
                        <span key={part}>{part}</span>
                      ))}
                    </p>
                  </div>
                )}
                {project.repository && (
                  <a
                    href={project.repository}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View the notebook on GitHub
                  </a>
                )}
                {project.visual === "school" && (
                  <div>
                    <h2>See them live</h2>
                    {[school, company].map((site) => (
                      <a
                        key={site.url}
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {site.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {project.media && (
                <div className={styles.media}>
                  <ProjectVideo media={project.media} />
                </div>
              )}
            </aside>
            <div className={styles.story}>
              {project.caseStudy ? (
                <ProductStory project={project} />
              ) : (
                <StudyStory project={project} />
              )}
            </div>
          </div>
        </article>
        <Link className={styles.next} href={`/work/${next.slug}`}>
          <span className="reveal">Next project</span>
          <strong className="reveal">
            {tidy(next.title)}
            {noBreak}
            <i aria-hidden="true">→</i>
          </strong>
        </Link>
        <Contact />
      </main>
    </>
  );
}
