"use client";

import { useState } from "react";
import { toolkit, toolkitUses } from "@/data/site";
import styles from "./Toolkit.module.css";

/** Point at a tool to see where it was used. */
export function Toolkit() {
  const [tool, setTool] = useState("Flutter");
  return (
    <div className={styles.toolkit}>
      <div className={styles.where} aria-live="polite">
        <h3>{tool}</h3>
        <p>I used it in:</p>
        <ul>
          {toolkitUses[tool].map((use) => (
            <li key={use}>{use}</li>
          ))}
        </ul>
      </div>
      <dl>
        {toolkit.map((set) => (
          <div key={set.group}>
            <dt>{set.group}</dt>
            <dd>
              {set.items.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={item === tool}
                  onClick={() => setTool(item)}
                  onPointerEnter={(event) =>
                    event.pointerType === "mouse" && setTool(item)
                  }
                >
                  {item}
                </button>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
