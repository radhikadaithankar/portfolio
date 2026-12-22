import { company, identity, positioning, school } from "@/data/site";
import { Silk } from "../silk/Silk";
import { SilkPicker } from "../silk/SilkPicker";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section id="top" className={`on-silk ${styles.hero}`}>
      <Silk border={84} />
      <h1 className={styles.name} data-woven>
        <span>{identity.firstName}</span> <span>{identity.lastName}</span>
      </h1>
      <div className={styles.foot}>
        <div className={styles.lead}>
          <p className={styles.statement}>{positioning.statement}</p>
          <p>
            Founder of {company.name}. Managing Director at {school.name}.
          </p>
        </div>
        <SilkPicker name="silk" />
      </div>
    </section>
  );
}
