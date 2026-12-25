import type { CSSProperties } from "react";
import { skillIcons } from "@/data/skill-icons";
import { toolkit } from "@/data/site";
import { tidy } from "@/lib/typography";
import { Spotlight } from "./Spotlight";
import styles from "./Skills.module.css";

export function Skills() {
  return (
    <Spotlight className={styles.skills}>
      {toolkit.map((set) => (
        <section key={set.group}>
          <h3 className="reveal">{set.group}</h3>
          <ul>
            {set.items.map((item, index) => {
              const icon = skillIcons[item];
              return (
                <li
                  key={item}
                  className="reveal"
                  // Each tile follows the one before it, so a row comes in
                  // from the left however many columns the window gives it.
                  style={{ "--order": (index * 35) / 100 } as CSSProperties}
                >
                  {icon && (
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      data-solid={icon.fill ? "" : undefined}
                    >
                      {icon.fill ? (
                        <path d={icon.fill} fill="currentColor" />
                      ) : (
                        <path
                          d={icon.stroke}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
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
        </section>
      ))}
    </Spotlight>
  );
}
