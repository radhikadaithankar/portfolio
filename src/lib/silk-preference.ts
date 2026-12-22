"use client";

import { useSyncExternalStore } from "react";
import {
  defaultSilk,
  silks,
  silkStorageKey,
  type Silk,
  type SilkId,
} from "@/data/silks";

const listeners = new Set<() => void>();

/** The inline script in the root layout sets `data-silk` before first paint. */
function currentId(): SilkId {
  return (document.documentElement.dataset.silk as SilkId) ?? defaultSilk;
}

export function currentSilk(): Silk {
  const id = currentId();
  return silks.find((silk) => silk.id === id) ?? silks[0];
}

export function subscribeSilk(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setSilk(id: SilkId) {
  document.documentElement.dataset.silk = id;
  try {
    localStorage.setItem(silkStorageKey, id);
  } catch {
    /* The choice still works for this visit. */
  }
  listeners.forEach((listener) => listener());
}

export function useSilkId() {
  return useSyncExternalStore(subscribeSilk, currentId, () => defaultSilk);
}
