import { Fade, Halo, Stars, bird, draw, lens, scatter, times } from "./kit";
import styles from "./scenes.module.css";

/** A classroom window. Most are lit, a few have gone home. */
const bay = (x: number, y: number, key: string) => {
  const lit = scatter(x + y) > 0.36;
  return (
    <g key={key}>
      {lit && (
        <rect
          x={x - 5}
          y={y - 5}
          width="50"
          height="42"
          rx="6"
          fill="#ffc27a"
          opacity=".16"
        />
      )}
      <rect
        x={x}
        y={y}
        width="40"
        height="32"
        rx="1.5"
        fill={lit ? "url(#sc-glass)" : "#43343b"}
      />
      <path
        d={`M${x + 20} ${y}v32M${x} ${y + 12}h40`}
        stroke={lit ? "#9a6142" : "#58464a"}
        strokeWidth="1.6"
      />
      <path d={`M${x - 2} ${y + 32}h44v3h-44z`} fill="#a78378" />
    </g>
  );
};

/** Each frond is a thin crescent: out along one curve, back along another. */
const fronds = [
  "M0 0C-34-40-92-40-128 6C-88-18-40-16 0 8Z",
  "M0 0C-46-22-100 4-116 62C-90 24-44 8 0 8Z",
  "M0 0C-28-58-74-78-120-62C-76-60-34-34-2 6Z",
  "M0 0C-8-52 14-92 58-108C28-78 10-42 6 4Z",
  "M0 0C34-40 92-40 128 6C88-18 40-16 0 8Z",
  "M0 0C46-22 100 4 112 66C88 26 44 8 0 8Z",
  "M0 0C28-54 76-72 122-52C78-54 36-32 2 6Z",
  "M0 0C-22 14-44 44-46 88C-30 50-12 26 4 8Z",
  "M0 0C24 14 42 46 42 92C28 52 10 28-4 8Z",
  "M0 0C-20-50-48-84-86-100C-56-74-30-44-6 2Z",
];

const palm = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-7 0C2-70-6-130 3-200L13-200C6-130 14-70 9 0ZM-15 4C-8-7 10-7 17 4Z"
      fill="#0c1716"
    />
    <path
      d="M-6 0C3-70-5-130 4-198"
      fill="none"
      stroke="#ffb877"
      strokeWidth="1.6"
      opacity=".45"
    />
    <g transform="translate(8 -200)" fill="#0c1716">
      {fronds.map((d) => (
        <path key={d} d={d} />
      ))}
      <circle cx="-5" cy="9" r="6" />
      <circle cx="6" cy="12" r="6" />
    </g>
  </g>
);

/** Dusk at the school in Parbhani. The building follows the real one. */
export function School() {
  return (
    <>
      <defs>
        <Fade
          id="sc-sky"
          stops={[
            [0, "#272647"],
            [0.3, "#694663"],
            [0.52, "#c26d66"],
            [0.7, "#f6a56e"],
            [0.82, "#ffd192"],
          ]}
        />
        <Halo id="sc-sun" color="#ffdba6" strength={0.95} />
        <radialGradient id="sc-disc">
          <stop offset=".5" stopColor="#fff4d6" />
          <stop offset="1" stopColor="#ffc783" />
        </radialGradient>
        <Fade
          id="sc-cloud"
          stops={[
            [0, "#5f4468"],
            [1, "#ffae7c"],
          ]}
        />
        <Fade
          id="sc-wall"
          stops={[
            [0, "#93706a"],
            [1, "#684c4c"],
          ]}
        />
        <Fade
          id="sc-gable"
          stops={[
            [0, "#b48c7e"],
            [1, "#93706a"],
          ]}
        />
        <linearGradient id="sc-tank">
          <stop offset="0" stopColor="#8d6c66" />
          <stop offset=".6" stopColor="#5d4347" />
          <stop offset="1" stopColor="#47333a" />
        </linearGradient>
        <Fade
          id="sc-glass"
          stops={[
            [0, "#ffe3a6"],
            [1, "#f4a85d"],
          ]}
        />
        <Fade
          id="sc-lawn"
          stops={[
            [0, "#2a3530"],
            [0.5, "#121b19"],
          ]}
        />
        <Fade
          id="sc-path"
          stops={[
            [0, "#f3bd86", 0.62],
            [1, "#d9a06a", 0.2],
          ]}
        />
        <Halo id="sc-spill" color="#ffb869" strength={0.36} />
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#sc-sky)" />
      <Stars count={12} seed={71} floor={130} />
      <g className={styles.far}>
        <circle cx="304" cy="318" r="330" fill="url(#sc-sun)" />
        <circle cx="304" cy="318" r="62" fill="url(#sc-disc)" />
        <g fill="url(#sc-cloud)">
          <path d={lens(300, 150, 360, 10)} opacity=".75" />
          <path d={lens(420, 180, 300, 7)} opacity=".55" />
          <path d={lens(-80, 110, 300, 8)} opacity=".6" />
          <path d={lens(480, 78, 260, 6)} opacity=".45" />
          <path d={lens(560, 232, 300, 8)} opacity=".6" />
        </g>
        <g fill="#ffd9a0">
          <path d={lens(40, 268, 190, 5)} opacity=".6" />
          <path d={lens(300, 300, 200, 4)} opacity=".5" />
        </g>
        <path
          d={`${bird(352, 146, 1.1)}${bird(384, 128, 0.9)}${bird(322, 170, 0.9)}${bird(416, 114, 0.7)}${bird(298, 196, 0.7)}`}
          fill="none"
          stroke="#3b2940"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity=".8"
        />
        <path
          d="M0 472C30 452 60 462 90 454S150 440 176 452V600H0ZM740 462C760 446 780 456 800 448V600H740Z"
          fill="#6e4960"
          opacity=".7"
        />
      </g>
      <g className={styles.mid}>
        {/* Ground under the building, for when the lawn in front slides down. */}
        <path d="M0 494H800V660H0Z" fill="#27322d" />
        <path
          d="M176 496V300h168l56-44 56 44h114V262h170v234z"
          fill="url(#sc-wall)"
        />
        <path d="M344 300l56-44 56 44z" fill="url(#sc-gable)" />
        <path
          d="M176 496V300h168l56-44 56 44h114V262h170"
          fill="none"
          stroke="#ffcf9a"
          strokeWidth="1.6"
          opacity=".55"
        />
        <circle
          cx="400"
          cy="284"
          r="11"
          fill="#2c4d78"
          stroke="#ffe0b0"
          strokeWidth="2"
        />
        <path
          d="M176 296h168v6H176zM456 296h114v6H456zM176 362h394v5H176zM176 428h394v5H176z"
          fill="#b8948a"
        />
        <path
          d="M176 302h168v3H176zM456 302h114v3H456zM176 367h394v3H176zM176 433h394v3H176z"
          fill="#3d2a30"
          opacity=".35"
        />
        <path d="M570 262v234" stroke="#3d2a30" strokeWidth="2" opacity=".35" />
        {[318, 384, 448].map((y) =>
          times(7, (i) => bay(192 + i * 53, y, `${y}-${i}`)),
        )}
        <path d="M604 262v-66a51 14 0 0 1 102 0v66z" fill="url(#sc-tank)" />
        <path
          d="M604 214h102M604 232h102"
          stroke="#d9966a"
          strokeWidth="4"
          strokeDasharray="9 7"
          opacity=".9"
        />
        <ellipse cx="655" cy="196" rx="51" ry="13" fill="#8a6967" />
        <path
          d="M604 196a51 13 0 0 1 102 0"
          fill="none"
          stroke="#ffcf9a"
          strokeWidth="1.6"
          opacity=".5"
        />
        {[318, 384, 448].map((y) =>
          times(2, (i) => bay(606 + i * 62, y, `t${y}-${i}`)),
        )}
        <ellipse cx="420" cy="500" rx="360" ry="26" fill="url(#sc-spill)" />
        <path
          d={times(17, (i) => {
            const x = 182 + i * 34 + scatter(i + 5) * 10;
            const r = 13 + scatter(i + 2) * 8;
            return draw`M${x - r} 500a${r} ${r} 0 0 1 ${r * 2} 0z`;
          }).join("")}
          fill="#1d2622"
        />
      </g>
      <g className={styles.near}>
        <path d="M0 494C200 480 600 480 800 494V660H0Z" fill="url(#sc-lawn)" />
        <path
          d="M0 494C200 480 600 480 800 494"
          fill="none"
          stroke="#f6a56e"
          strokeWidth="1.6"
          opacity=".35"
        />
        <path
          d="M322 660C352 566 380 520 392 484h20c12 36 44 82 78 176z"
          fill="url(#sc-path)"
        />
        {palm(74, 518, 1.35)}
        {palm(160, 514, 0.95)}
      </g>
    </>
  );
}
