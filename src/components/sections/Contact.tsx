import { company, contact, identity } from "@/data/site";
import { CopyEmail } from "../CopyEmail";
import { MotionToggle } from "../MotionToggle";
import { Silk } from "../silk/Silk";
import { SilkPicker } from "../silk/SilkPicker";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section
      id="contact"
      className={`on-silk ${styles.contact}`}
      aria-labelledby="contact-title"
    >
      <Silk border={84} />
      <h2 id="contact-title" data-woven>
        Have something in mind?
      </h2>
      <p className={styles.email}>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <CopyEmail email={contact.email} />
      </p>
      <div className={styles.routes}>
        <div>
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
        <div>
          <h3>Want Compass for your school, or a custom build?</h3>
          <p>
            <a href={company.url} target="_blank" rel="noopener noreferrer">
              Talk to {company.name}
            </a>
          </p>
        </div>
        <div>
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
          © {new Date().getFullYear()} {identity.fullName}. {identity.location}.
        </p>
        <MotionToggle />
        <SilkPicker name="silk-footer" />
      </footer>
    </section>
  );
}
