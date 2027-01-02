import { skillIcons } from "@/data/skill-icons";
import { toolkit } from "@/data/site";
import { tidy } from "@/lib/typography";
import styles from "./Toolbox.module.css";

/** The tools and methods behind the work, each with its mark. */
export function Toolbox() {
  return (
    <ul className={styles.tools}>
      {toolkit
        .flatMap((set) => set.items)
        .map((item) => {
          const icon = skillIcons[item];
          return (
            <li key={item}>
              {icon && (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {icon.fill ? (
                    <path d={icon.fill} fill="currentColor" />
                  ) : (
                    <path
                      d={icon.stroke}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              )}
              {tidy(item)}
            </li>
          );
        })}
    </ul>
  );
}
