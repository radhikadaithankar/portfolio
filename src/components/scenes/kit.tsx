import type { CSSProperties } from "react";
import styles from "./scenes.module.css";

export const mint = "#74d3ac";
export const amber = "#ffc27a";

/** Even spacing for windows, planks and stars. */
export const times = <T,>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index));

/** Same scatter on the server and in the browser. */
export const scatter = (seed: number) => {
  const x = Math.sin(seed * 91.7) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

/** A tenth is finer than a screen can show, and keeps the page small. */
export const tenth = (value: number) => Math.round(value * 10) / 10;

/** Writes a path with each number rounded to a tenth. */
export const draw = (
  parts: TemplateStringsArray,
  ...values: (number | string)[]
) =>
  parts.reduce((path, part, i) => {
    const value = values[i - 1];
    return path + (typeof value === "number" ? tenth(value) : value) + part;
  });

/** Staggers a looping animation, so neighbours do not move together. */
export const delay = (seconds: number) =>
  ({ "--delay": `${seconds.toFixed(1)}s` }) as CSSProperties;

const starSizes = [1, 1.5, 2.1];

/**
 * A sky of stars. Every fifth one twinkles where motion is on. The rest are
 * dots along a few paths, which keeps a hundred stars to a few elements.
 */
export function Stars({
  count,
  seed,
  floor,
}: {
  count: number;
  seed: number;
  floor: number;
}) {
  const stars = times(count, (i) => {
    const size = scatter(seed + i + 99);
    return {
      x: Math.round(scatter(seed + i) * 800),
      y: Math.round(scatter(seed + i + 50) * floor),
      rank: size > 0.92 ? 2 : size > 0.7 ? 1 : 0,
      bright: scatter(seed + i + 20) > 0.5,
      twinkles: i % 5 === 0,
      delay: scatter(seed + i + 7) * 6,
    };
  });
  return (
    <>
      {starSizes.flatMap((r, rank) =>
        [false, true].map((bright) => {
          const dots = stars
            .filter(
              (star) =>
                !star.twinkles && star.rank === rank && star.bright === bright,
            )
            .map((star) => `M${star.x} ${star.y}h.01`);
          return dots.length ? (
            <path
              key={`${rank}-${bright}`}
              d={dots.join("")}
              fill="none"
              stroke="#fff"
              strokeWidth={r * 2}
              strokeLinecap="round"
              opacity={bright ? 0.85 : 0.42}
            />
          ) : null;
        }),
      )}
      {stars
        .filter((star) => star.twinkles)
        .map((star, i) => (
          <circle
            key={i}
            className={styles.twinkle}
            style={delay(star.delay)}
            cx={star.x}
            cy={star.y}
            r={starSizes[star.rank]}
            fill="#fff"
            opacity={star.bright ? 0.9 : 0.6}
          />
        ))}
    </>
  );
}

/** A round light that fades to nothing at its edge. */
export function Halo({
  id,
  color,
  strength = 1,
}: {
  id: string;
  color: string;
  strength?: number;
}) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={strength} />
      <stop
        offset=".4"
        stopColor={color}
        stopOpacity={Math.round(strength * 36) / 100}
      />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

/** A top-to-bottom blend. Each stop is an offset, a colour and an opacity. */
export function Fade({
  id,
  stops,
}: {
  id: string;
  stops: readonly (readonly [number, string, number?])[];
}) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([offset, color, opacity], i) => (
        <stop key={i} offset={offset} stopColor={color} stopOpacity={opacity} />
      ))}
    </linearGradient>
  );
}

/** The onion dome of a Mughal roof, standing on (x, y). */
export const dome = (x: number, y: number, r: number) =>
  draw`M${x - r} ${y}C${x - r * 1.35} ${y - r * 0.95} ${x - r * 0.4} ${y - r * 1.25} ${x} ${y - r * 1.85}C${x + r * 0.4} ${y - r * 1.25} ${x + r * 1.35} ${y - r * 0.95} ${x + r} ${y}Z`;

/** A streak of cloud, pointed at both ends. */
export const lens = (x: number, y: number, w: number, h: number) =>
  draw`M${x} ${y}Q${x + w / 2} ${y - h * 2} ${x + w} ${y}Q${x + w / 2} ${y + h} ${x} ${y}Z`;

/** A bird far off, wings up. */
export const bird = (x: number, y: number, s: number) =>
  draw`M${x - 9 * s} ${y}q${4.5 * s} ${-6 * s} ${9 * s} 0q${4.5 * s} ${-6 * s} ${9 * s} 0`;
