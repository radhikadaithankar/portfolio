import { Fade, Halo, Stars, amber, delay, scatter, times } from "./kit";
import styles from "./scenes.module.css";

type Edge = (x: number) => number;

/** The lower edge of a curtain of northern lights, as one smooth line. */
const wave = (edge: Edge) => {
  const points = times(43, (i) => [
    -20 + i * 20,
    Math.round(edge(-20 + i * 20)),
  ]);
  return points.slice(1, -1).reduce((path, [x, y], i) => {
    const [nextX, nextY] = points[i + 2];
    return `${path}Q${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`;
  }, `M${points[0][0]} ${points[0][1]}`);
};

/** How far each band of light reaches above the edge, tallest first. */
const reach = times(20, (i) => 150 * 0.85 ** i);

/**
 * A curtain of northern lights. Bands of light stand on a wavy lower edge and
 * thin towards the top, and a few fine rays run up through them.
 */
function Curtain({
  id,
  edge,
  height,
  color,
  rays,
}: {
  id: string;
  edge: Edge;
  height: number;
  color: string;
  rays: string;
}) {
  return (
    <>
      <defs>
        <path id={id} d={wave(edge)} />
      </defs>
      <g fill="none" stroke={color}>
        {reach.map((band) => {
          const size = Math.round(band * height);
          return (
            <use
              key={band}
              href={`#${id}`}
              y={-size / 2}
              strokeWidth={size}
              opacity=".035"
            />
          );
        })}
        <use href={`#${id}`} strokeWidth="14" opacity=".08" />
        <use href={`#${id}`} strokeWidth="5" opacity=".12" />
      </g>
      <g fill={rays}>
        {times(44, (i) => {
          const x = Math.round(i * 19 + scatter(i + height) * 16 - 10);
          const tall = Math.round(
            height * (70 + scatter(i * 3 + height) * 110),
          );
          return (
            <rect
              key={i}
              x={x}
              y={Math.round(edge(x)) - tall}
              width={2 + Math.round(scatter(i + 5) * 4)}
              height={tall}
              opacity={Math.round((0.15 + scatter(i + 40) * 0.3) * 100) / 100}
            />
          );
        })}
      </g>
    </>
  );
}

/** An open door on the horizon. */
export function Next() {
  return (
    <>
      <defs>
        <Fade
          id="nx-sky"
          stops={[
            [0, "#03060f"],
            [0.45, "#071c2c"],
            [0.75, "#124049"],
          ]}
        />
        <Fade
          id="nx-green"
          stops={[
            [0, "#5fe0a8", 0],
            [0.6, "#5fe0a8", 0.42],
            [0.9, "#9bf5cd", 0.8],
            [1, "#9bf5cd", 0],
          ]}
        />
        <Fade
          id="nx-blue"
          stops={[
            [0, "#7aa8ff", 0],
            [0.6, "#7aa8ff", 0.36],
            [0.9, "#a9c8ff", 0.62],
            [1, "#a9c8ff", 0],
          ]}
        />
        <Fade
          id="nx-peak"
          stops={[
            [0, "#1d4a58"],
            [1, "#0f2c38"],
          ]}
        />
        <Fade
          id="nx-haze"
          stops={[
            [0, "#1f5560", 0],
            [1, "#1f5560", 0.6],
          ]}
        />
        <Fade
          id="nx-hill"
          stops={[
            [0, "#0f2a31"],
            [0.6, "#071519"],
          ]}
        />
        <Halo id="nx-door" color="#ffe2ae" strength={0.7} />
        <Halo id="nx-pool" color="#ffe2ae" strength={0.6} />
        <radialGradient id="nx-room" cx=".5" cy=".6">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset="1" stopColor="#ffe1a8" />
        </radialGradient>
        <Fade
          id="nx-path"
          stops={[
            [0, "#ffe6b8", 0.75],
            [1, "#ffe2ae", 0.12],
          ]}
        />
        <linearGradient id="nx-trail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#nx-sky)" />
      <Stars count={96} seed={400} floor={400} />
      <g className={styles.far}>
        <Curtain
          id="nx-high"
          edge={(x) => 150 + Math.sin(x / 150 + 2) * 34 + Math.sin(x / 58) * 14}
          height={0.8}
          color="#7aa8ff"
          rays="url(#nx-blue)"
        />
        <Curtain
          id="nx-low"
          edge={(x) => 228 + Math.sin(x / 128) * 42 + Math.sin(x / 46 + 1) * 18}
          height={1}
          color="#5fe0a8"
          rays="url(#nx-green)"
        />
        <path
          className={styles.shoot}
          style={delay(3)}
          d="M600 66l64-32"
          stroke="url(#nx-trail)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M0 440L130 340 230 410 350 310 470 420 590 330 700 404 800 350V600H0Z"
          fill="url(#nx-peak)"
        />
        <path
          d="M130 340l-30 23 13-3 9 12 10-13 9 9 8-11zM350 310l-34 28 14-4 10 14 11-15 9 10 10-12zM590 330l-30 23 12-3 9 12 10-13 8 8 9-10z"
          fill="#bfe6ee"
          opacity=".4"
        />
        <path d="M0 380H800V470H0Z" fill="url(#nx-haze)" />
      </g>
      <g className={styles.mid}>
        <path
          d="M0 476C180 420 300 452 430 440S680 420 800 462V620H0Z"
          fill="url(#nx-hill)"
        />
        <path
          d="M0 476C180 420 300 452 430 440S680 420 800 462"
          fill="none"
          stroke="#4f9aa0"
          strokeWidth="1.5"
          opacity=".4"
        />
        <circle cx="438" cy="392" r="190" fill="url(#nx-door)" />
        {/* With the door, so the light never parts from its threshold. */}
        <path
          d="M394 458h88c10 40 96 96 180 202H180c104-96 200-154 214-202z"
          fill="url(#nx-path)"
        />
        <ellipse cx="438" cy="452" rx="170" ry="26" fill="url(#nx-pool)" />
        <path d="M400 452V318h76v134z" fill="url(#nx-room)" />
        <path d="M400 318l-46-16v164l46-14z" fill="#2f5356" />
        <path
          d="M400 318l-46-16v164"
          fill="none"
          stroke="#6fa7a4"
          strokeWidth="1.5"
          opacity=".6"
        />
        <path
          d="M365 324l27 8v52l-27-3zM365 393l27 3v47l-27 8z"
          fill="#27474a"
        />
        <circle cx="359.5" cy="389" r="3" fill={amber} />
        <path
          d="M396 452V314h84v138"
          fill="none"
          stroke="#5b8785"
          strokeWidth="7"
        />
        <path d="M390 452h96v6h-96z" fill="#5b8785" />
      </g>
      <g className={styles.near}>
        <path
          d="M0 560C160 520 240 560 330 660H0ZM800 540C680 520 600 560 560 660H800Z"
          fill="#040c0f"
        />
        {times(7, (i) => (
          <circle
            key={i}
            className={styles.twinkle}
            style={delay(scatter(i + 2) * 5)}
            cx={Math.round(60 + scatter(i + 23) * 680)}
            cy={Math.round(470 + scatter(i + 51) * 60)}
            r="2"
            fill="#ffe9b8"
            opacity=".8"
          />
        ))}
      </g>
    </>
  );
}
