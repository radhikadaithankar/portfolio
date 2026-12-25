import { company, contact, identity } from "@/data/site";
import { CopyEmail } from "../CopyEmail";
import { MotionToggle } from "../MotionToggle";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section
      id="contact"
      className={styles.contact}
      aria-labelledby="contact-title"
    >
      <h2 id="contact-title" className="lit unveil">
        Have something in mind?
      </h2>
      <p className={`reveal ${styles.email}`}>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <CopyEmail email={contact.email} />
      </p>
      <div className={styles.routes}>
        <div className="arrive">
          <h3>Hiring for AI or data roles?</h3>
          <p>
            Email me, or{" "}
            <a
              href="https://cv.radhikakd.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              read my CV
            </a>
            .
          </p>
        </div>
        <div className="arrive">
          <h3>Want Eve Compass for your school, or a custom build?</h3>
          <p>
            <a href={company.url} target="_blank" rel="noopener noreferrer">
              Talk to {company.name}
            </a>
          </p>
        </div>
        <div className="arrive">
          <h3>Find me elsewhere</h3>
          <p className={styles.elsewhere}>
            <a
              href={contact.linkedin}
              target="_blank"
              rel="me noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href={contact.github}
              target="_blank"
              rel="me noopener noreferrer"
            >
              GitHub
            </a>
          </p>
        </div>
      </div>
      <footer className={styles.footer}>
        <p>
          © {identity.fullName}. {identity.location}.
        </p>
        <MotionToggle />
      </footer>
    </section>
  );
}
