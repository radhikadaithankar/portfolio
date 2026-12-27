import {
  Fade,
  Halo,
  Stars,
  amber,
  delay,
  mint,
  scatter,
  tenth,
  times,
} from "./kit";
import styles from "./scenes.module.css";

type Twig = { d: string; width: number; tip?: [number, number] };

/** A tree that forks like a circuit. Drawn once, the same everywhere. */
function grow(
  x: number,
  y: number,
  angle: number,
  length: number,
  depth: number,
  seed: number,
): Twig[] {
  const nx = Math.round(x + Math.cos(angle) * length);
  const ny = Math.round(y + Math.sin(angle) * length);
  const twig: Twig = {
    d: `M${x} ${y}L${nx} ${ny}`,
    width: depth * 1.5 + 1,
    tip: depth === 0 ? [nx, ny] : undefined,
  };
  if (!depth) return [twig];
  const spread = 0.42 + scatter(seed) * 0.2;
  return [
    twig,
    ...grow(nx, ny, angle - spread, length * 0.8, depth - 1, seed * 2 + 1),
    ...grow(nx, ny, angle + spread, length * 0.8, depth - 1, seed * 2 + 2),
  ];
}
const tree = grow(400, 262, -Math.PI / 2, 56, 5, 1);
const tips = tree.flatMap((twig) => (twig.tip ? [twig.tip] : []));
/** One path for each thickness of branch, trunk first. */
const widths = [...new Set(tree.map((twig) => twig.width))];

/** Tracks on the ground, running out from under the phone like a circuit. */
const tracks = [
  "M372 484v22h-58l-34 34h-70",
  "M388 484v40l-30 30v20",
  "M412 484v40l30 30v20",
  "M428 484v22h58l34 34h70",
];
const pads = [
  [210, 540],
  [358, 574],
  [442, 574],
  [590, 540],
];

/** Evaradh: a tree growing out of the first product. */
export function Evaradh() {
  return (
    <>
      <defs>
        <Fade
          id="ev-sky"
          stops={[
            [0, "#030b0a"],
            [0.4, "#092620"],
            [0.72, "#165043"],
            [0.82, "#1f6654"],
          ]}
        />
        <Halo id="ev-glow" color={mint} strength={0.42} />
        <Halo id="ev-leaf" color="#b9f3d9" strength={0.7} />
        <Halo id="ev-fruit" color={amber} strength={0.7} />
        <linearGradient
          id="ev-bark"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="262"
          x2="0"
          y2="60"
        >
          <stop offset="0" stopColor="#4fc095" />
          <stop offset="1" stopColor="#c1f6de" />
        </linearGradient>
        <Fade
          id="ev-floor"
          stops={[
            [0, "#0d2a23"],
            [0.4, "#061210"],
          ]}
        />
        <Fade
          id="ev-case"
          stops={[
            [0, "#1a2a28"],
            [1, "#080f10"],
          ]}
        />
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#ev-sky)" />
      <Stars count={36} seed={200} floor={400} />
      <g className={styles.far}>
        <circle cx="400" cy="170" r="330" fill="url(#ev-glow)" />
        <path
          d="M0 470C90 440 170 456 250 462S420 440 520 458 700 436 800 462V600H0Z"
          fill="#12453a"
        />
        <path
          d="M0 470C90 440 170 456 250 462S420 440 520 458 700 436 800 462"
          fill="none"
          stroke={mint}
          strokeWidth="1.5"
          opacity=".3"
        />
      </g>
      <g className={styles.mid}>
        {times(9, (i) => (
          <circle
            key={i}
            className={styles.rise}
            style={delay(i * 0.7)}
            cx={Math.round(250 + scatter(i + 31) * 300)}
            cy={Math.round(120 + scatter(i + 61) * 230)}
            r={tenth(1.4 + scatter(i + 12) * 1.2)}
            fill="#dffcef"
            opacity=".7"
          />
        ))}
      </g>
      <g className={styles.near}>
        <path d="M0 482H800V660H0Z" fill="url(#ev-floor)" />
        <path d="M0 482H800v1.5H0Z" fill={mint} opacity=".35" />
        <g fill="none" stroke={mint} strokeWidth="1.5" opacity=".34">
          {tracks.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {pads.map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="4"
            fill="#061210"
            stroke={mint}
            strokeWidth="1.5"
            opacity=".5"
          />
        ))}
        {/* The tree stands in the phone, so the two move as one. */}
        <g fill="none" strokeLinecap="round">
          {widths.map((width) => (
            <path
              key={width}
              d={tree
                .filter((twig) => twig.width === width)
                .map((twig) => twig.d)
                .join("")}
              stroke="url(#ev-bark)"
              strokeWidth={width}
            />
          ))}
          {tips.map(([x, y], i) => {
            const fruit = i % 5 === 0;
            const r = Math.round((4.5 + scatter(i) * 4.5) * 10) / 10;
            return (
              <g
                key={i}
                className={i % 3 ? undefined : styles.pulse}
                style={i % 3 ? undefined : delay(scatter(i + 4) * 4)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={tenth(r * 3)}
                  fill={fruit ? "url(#ev-fruit)" : "url(#ev-leaf)"}
                />
                <circle cx={x} cy={y} r={r} fill={fruit ? amber : "#c9f8e2"} />
              </g>
            );
          })}
        </g>
        <ellipse
          cx="400"
          cy="372"
          rx="210"
          ry="170"
          fill="url(#ev-glow)"
          opacity=".7"
        />
        <rect
          x="318"
          y="244"
          width="164"
          height="240"
          rx="28"
          fill="url(#ev-case)"
          stroke="#6d8a83"
          strokeWidth="2.5"
        />
        <rect x="327" y="253" width="146" height="222" rx="20" fill="#f7f6f2" />
        <rect
          x="384"
          y="259"
          width="32"
          height="6"
          rx="3"
          fill="#10202b"
          opacity=".8"
        />
        <rect x="340" y="276" width="26" height="26" rx="7" fill="#24473d" />
        <path d="M353 281l3.5 8 3.5 0-7 8-7-8 3.5 0z" fill={amber} />
        <rect x="374" y="281" width="58" height="7" rx="3.5" fill="#10202b" />
        <rect x="374" y="293" width="36" height="5" rx="2.5" fill="#9fb0aa" />
        <circle cx="452" cy="289" r="8" fill="#e6ebe6" />
        <circle cx="456.5" cy="284" r="3" fill="#f08a6b" />
        <rect x="340" y="314" width="120" height="52" rx="12" fill="#24473d" />
        <rect x="350" y="324" width="50" height="6" rx="3" fill="#b9f3d9" />
        <rect x="350" y="336" width="74" height="5" rx="2.5" fill="#6f9b8c" />
        <rect x="350" y="350" width="38" height="8" rx="4" fill={mint} />
        <circle
          cx="438"
          cy="340"
          r="12"
          fill="none"
          stroke="#3b6a5c"
          strokeWidth="4"
        />
        <path
          d="M438 328a12 12 0 0 1 10.4 18"
          fill="none"
          stroke={mint}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="340" y="376" width="56" height="50" rx="10" fill="#e6ebe6" />
        <rect x="404" y="376" width="56" height="50" rx="10" fill="#e6ebe6" />
        <rect x="349" y="385" width="16" height="16" rx="5" fill="#24473d" />
        <rect x="413" y="385" width="16" height="16" rx="5" fill={amber} />
        <rect x="349" y="408" width="32" height="5" rx="2.5" fill="#10202b" />
        <rect x="413" y="408" width="28" height="5" rx="2.5" fill="#10202b" />
        <rect x="340" y="436" width="120" height="30" rx="15" fill="#10202b" />
        <circle cx="364" cy="451" r="4.5" fill={mint} />
        <circle cx="388" cy="451" r="3.5" fill="#51655f" />
        <circle cx="412" cy="451" r="3.5" fill="#51655f" />
        <circle cx="436" cy="451" r="3.5" fill="#51655f" />
      </g>
    </>
  );
}
