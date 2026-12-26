"use client";

import type { PointerEvent, ReactNode } from "react";

/**
 * Tells each child tile where the pointer is, so its CSS can light the edge
 * nearest to it. See Skills.module.css.
 */
export function Spotlight({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    for (const tile of event.currentTarget.querySelectorAll<HTMLElement>(
      "li",
    )) {
      const box = tile.getBoundingClientRect();
      tile.style.setProperty("--px", `${event.clientX - box.left}px`);
      tile.style.setProperty("--py", `${event.clientY - box.top}px`);
    }
  }
  return (
    <div className={className} onPointerMove={follow}>
      {children}
    </div>
  );
}
