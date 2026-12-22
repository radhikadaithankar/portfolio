/**
 * The colourways a visitor can put on the site. Shot silk is woven from two
 * colours: `warp` runs down the cloth and `weft` runs across it, and the one
 * you see depends on the angle. Page colours for each live in globals.css
 * under the matching `data-silk` value.
 */
export const silks = [
  { id: "peacock", name: "Peacock", warp: "#0a6064", weft: "#6e1852" },
  { id: "pomegranate", name: "Pomegranate", warp: "#7a102b", weft: "#84390f" },
  { id: "indigo", name: "Indigo", warp: "#22347c", weft: "#7c2c5c" },
  { id: "leaf", name: "Leaf", warp: "#2f6416", weft: "#96244f" },
] as const;

export type Silk = (typeof silks)[number];
export type SilkId = Silk["id"];
export const defaultSilk: SilkId = "peacock";
export const silkStorageKey = "portfolio-silk-v1";
