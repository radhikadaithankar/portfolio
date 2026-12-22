"use client";

import { useEffect } from "react";

/** Links can point inside a closed row. Open it first, so there is something to go to. */
export function OpenOnHash() {
  useEffect(() => {
    function open(hash: string) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const row = target?.closest("details");
      if (!row || row.open) return;
      row.open = true;
      return target;
    }
    const arrive = () => open(location.hash)?.scrollIntoView();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a");
      if (link?.hash) open(link.hash);
    };
    arrive();
    window.addEventListener("hashchange", arrive);
    // Capture, so the row is open before the router looks for the target.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", arrive);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
