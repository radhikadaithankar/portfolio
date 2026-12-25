import { faq } from "@/data/faq";
import styles from "./Faq.module.css";

/** Visible answers; the same text feeds the FAQPage structured data. */
export function Faq() {
  return (
    <section id="faq" className={styles.faq} aria-labelledby="faq-title">
      <h2 id="faq-title" className="unveil">
        Quick answers
      </h2>
      <div>
        {faq.map((item) => (
          <details key={item.question} className="reveal">
            <summary>
              <h3>{item.question}</h3>
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
