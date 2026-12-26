import {
  Fade,
  Halo,
  Stars,
  amber,
  delay,
  draw,
  lens,
  mint,
  scatter,
  times,
} from "./kit";
import styles from "./scenes.module.css";

const layers = [3, 5, 5, 2].map((count, column) =>
  times(
    count,
    (i) => [150 + column * 96, 150 + (i - (count - 1) / 2) * 46] as const,
  ),
);
/** The route one signal takes through the network, as a node in each layer. */
const route = [1, 3, 1, 0];

/** The far bank: left edge, width and roof height of each office block. */
const blocks = [
  [204, 38, 398],
  [246, 26, 380],
  [276, 44, 408],
  [330, 22, 388],
  [412, 30, 400],
  [446, 20, 384],
  [494, 30, 392],
] as const;

const eye = { x: 112, y: 340, r: 90 };
/** Where each capsule hangs on the wheel. */
const pods = times(20, (i) => {
  const angle = (i / 20) * Math.PI * 2;
  return [
    Math.round(eye.x + Math.cos(angle) * eye.r),
    Math.round(eye.y + Math.sin(angle) * eye.r),
  ];
});

/** A window with a pointed head, as on the Palace of Westminster. */
const lancet = (x: number, y: number, w: number, h: number) =>
  draw`M${x} ${y + h}V${y + w * 0.6}Q${x} ${y + w * 0.1} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.1} ${x + w} ${y + w * 0.6}V${y + h}Z`;

/** London at night, with a network drawn among the stars. */
export function London() {
  return (
    <>
      <defs>
        <Fade
          id="ld-sky"
          stops={[
            [0, "#040a19"],
            [0.36, "#0a2040"],
            [0.6, "#163d66"],
            [0.75, "#2d5f88"],
          ]}
        />
        <Halo id="ld-moonlight" color="#cfe0ff" strength={0.5} />
        <radialGradient id="ld-moon" cx=".4" cy=".38">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#d5e1fb" />
        </radialGradient>
        <Halo id="ld-node" color={mint} strength={0.5} />
        <Halo id="ld-wheel" color="#6fb3ea" strength={0.26} />
        <Halo id="ld-lamp" color={amber} strength={0.6} />
        <Fade
          id="ld-far"
          stops={[
            [0, "#2a577d"],
            [1, "#214a6e"],
          ]}
        />
        <Fade
          id="ld-water"
          stops={[
            [0, "#12304f"],
            [0.5, "#0a1c30"],
          ]}
        />
        <Fade
          id="ld-streak"
          stops={[
            [0, amber, 0.6],
            [1, amber, 0],
          ]}
        />
        <Fade
          id="ld-shine"
          stops={[
            [0, "#bfe0ff", 0.42],
            [1, "#bfe0ff", 0],
          ]}
        />
        <Fade
          id="ld-tower"
          stops={[
            [0, "#25506f"],
            [0.5, "#17384f"],
            [1, "#0e2638"],
          ]}
        />
        <radialGradient id="ld-face">
          <stop offset=".3" stopColor="#fff7e2" />
          <stop offset="1" stopColor="#ffcf86" />
        </radialGradient>
        <Fade
          id="ld-glass"
          stops={[
            [0, "#ffe0a8"],
            [1, "#f2a45c"],
          ]}
        />
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#ld-sky)" />
      <Stars count={64} seed={3} floor={330} />
      <g className={styles.far}>
        <circle cx="676" cy="100" r="150" fill="url(#ld-moonlight)" />
        <circle cx="676" cy="100" r="34" fill="url(#ld-moon)" />
        <path
          d="M655 91a8 8 0 1 0 16 0 8 8 0 1 0-16 0ZM681 113a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0ZM678 82a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0ZM664 114a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z"
          fill="#b9c8ea"
          opacity=".55"
        />
        <g fill="#1b3a60">
          <path d={lens(330, 296, 200, 5)} opacity=".6" />
          <path d={lens(-40, 292, 230, 6)} opacity=".5" />
        </g>
        <g stroke={mint} fill="none">
          <path
            d={layers
              .slice(1)
              .flatMap((to, column) =>
                layers[column].flatMap((a) =>
                  to.map((b) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`),
                ),
              )
              .join("")}
            strokeWidth="1"
            opacity=".26"
          />
          {route.slice(1).map((to, column) => {
            const a = layers[column][route[column]];
            const b = layers[column + 1][to];
            const d = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
            return (
              <g key={column}>
                <path d={d} strokeWidth="2" opacity=".75" />
                <path
                  className={styles.signal}
                  style={delay(column * 2.3)}
                  d={d}
                  pathLength="100"
                  stroke="#eafff5"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="10 200"
                  strokeDashoffset="-45"
                />
              </g>
            );
          })}
        </g>
        {layers.map((nodes, column) =>
          nodes.map(([x, y], i) => {
            const lit = route[column] === i;
            return (
              <g key={`${x}-${y}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={lit ? 24 : 16}
                  fill="url(#ld-node)"
                  opacity={lit ? 1 : 0.6}
                />
                <circle
                  cx={x}
                  cy={y}
                  r="6.5"
                  fill={lit ? "#c4f7df" : "#0d2437"}
                  stroke={mint}
                  strokeWidth="2.5"
                />
              </g>
            );
          }),
        )}
      </g>
      <g className={styles.mid}>
        <path
          fill="url(#ld-far)"
          d="M190 446V404h30v-18h22v18h40v-30h18v30h34V352h6v-28h4v28h6v94ZM362 446v-40h10c0-20 8-32 20-36v-12h4v12c12 4 20 16 20 36h10v40ZM452 446L466 246l4-16 4 16 14 200ZM530 446v-76c0-30 10-48 18-54 8 6 18 24 18 54v76ZM566 446v-52h24v52Z"
          opacity=".85"
        />
        <circle cx={eye.x} cy={eye.y} r="150" fill="url(#ld-wheel)" />
        <path
          d={`M${eye.x} ${eye.y}L74 448M${eye.x} ${eye.y}L150 448`}
          stroke="#3d6f97"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <g
          className={styles.turn}
          style={{ transformOrigin: `${eye.x}px ${eye.y}px` }}
        >
          <circle
            cx={eye.x}
            cy={eye.y}
            r={eye.r}
            fill="none"
            stroke="#7fb4dc"
            strokeWidth="3"
          />
          <circle
            cx={eye.x}
            cy={eye.y}
            r={eye.r - 9}
            fill="none"
            stroke="#5b93be"
            strokeWidth="1.2"
          />
          <path
            d={pods.map(([x, y]) => `M${eye.x} ${eye.y}L${x} ${y}`).join("")}
            stroke="#5b93be"
            strokeWidth="1"
            opacity=".55"
          />
          <path
            d={pods.map(([x, y]) => `M${x} ${y}h.01`).join("")}
            stroke="#d9eeff"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        <circle
          cx={eye.x}
          cy={eye.y}
          r="7"
          fill="#17384f"
          stroke="#7fb4dc"
          strokeWidth="2.5"
        />
        <g fill="#16385a">
          {blocks.map(([x, w, top]) => (
            <path key={x} d={`M${x} 446V${top}h${w}V446Z`} />
          ))}
          <path d="M0 438h800v26H0Z" />
        </g>
        {blocks.flatMap(([x, w, top]) =>
          times(Math.floor((w - 6) / 7) * Math.floor((434 - top) / 9), (i) => {
            const columns = Math.floor((w - 6) / 7);
            return scatter(x + i * 3.1) > 0.58 ? (
              <rect
                key={`${x}-${i}`}
                x={x + 5 + (i % columns) * 7}
                y={top + 6 + Math.floor(i / columns) * 9}
                width="3"
                height="4"
                fill={amber}
                opacity={scatter(x + i) > 0.5 ? 0.85 : 0.45}
              />
            ) : null;
          }),
        )}
        <path d="M0 437.5h800v1.5H0Z" fill="#5b93be" opacity=".6" />
        {times(7, (i) => {
          const x = 226 + i * 54;
          return (
            <g key={i}>
              <path d={`M${x} 438v-13`} stroke="#0f2a44" strokeWidth="2" />
              <circle cx={x} cy="423" r="13" fill="url(#ld-lamp)" />
              <circle cx={x} cy="423" r="2.6" fill="#ffe9c4" />
            </g>
          );
        })}
      </g>
      <path d="M0 446H800V600H0Z" fill="url(#ld-water)" />
      {times(7, (i) => (
        <rect
          key={i}
          x={225 + i * 54}
          y="448"
          width="2.4"
          height={Math.round(34 + scatter(i + 4) * 26)}
          fill="url(#ld-streak)"
        />
      ))}
      {times(9, (i) => (
        <rect
          key={i}
          x={Math.round(36 + i * 17 + scatter(i + 12) * 8)}
          y="448"
          width="2.4"
          height={Math.round(22 + scatter(i + 60) * 44)}
          fill="url(#ld-shine)"
          opacity={0.4 + scatter(i + 90) * 0.6}
        />
      ))}
      {times(16, (i) => (
        <rect
          key={i}
          x={Math.round(30 + scatter(i) * 500)}
          y={456 + i * 4.5}
          width={Math.round(24 + scatter(i + 30) * 80)}
          height="2"
          rx="1"
          fill={i % 3 ? "#6aa6d2" : amber}
          opacity=".34"
        />
      ))}
      <g className={styles.near}>
        <circle cx="606" cy="238" r="84" fill="url(#ld-lamp)" opacity=".6" />
        <path
          fill="url(#ld-tower)"
          d="M580 660V270h52v390ZM572 270v-6h68v6ZM574 264V206h64v58ZM570 206v-6h72v6ZM580 200V172h52v28ZM574 172l16-32h32l16 32ZM594 140V122h24v18ZM592 122l14-62 14 62ZM605.2 62V42h1.600v20ZM573 200v-16l2-6 2 6v16Zm62 0v-16l2-6 2 6v16Z"
        />
        <path
          d="M587 196v-16q0-3 2-3t2 3v16Zm9 0v-16q0-3 2-3t2 3v16Zm9 0v-16q0-3 2-3t2 3v16Zm9 0v-16q0-3 2-3t2 3v16Zm9 0v-16q0-3 2-3t2 3v16Z"
          fill="#0b2031"
        />
        <path d="M599 136v-9h3v9Zm6 0v-9h3v9Zm6 0v-9h3v9Z" fill={amber} />
        <circle cx="606" cy="235" r="25" fill="#0f2a40" />
        <circle cx="606" cy="235" r="21.5" fill="url(#ld-face)" />
        <path
          d={times(12, (i) => {
            const a = (i / 12) * Math.PI * 2;
            const at = (r: number) =>
              `${(606 + Math.cos(a) * r).toFixed(1)} ${(235 + Math.sin(a) * r).toFixed(1)}`;
            return `M${at(17)}L${at(20)}`;
          }).join("")}
          stroke="#7a5a35"
          strokeWidth="1.2"
        />
        <path
          d="M606 235v-15M606 235l10 6"
          stroke="#17384f"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="606" cy="235" r="2.2" fill="#17384f" />
        {times(27, (i) => {
          const x = 589 + (i % 3) * 14.5;
          const y = 288 + Math.floor(i / 3) * 26;
          const lit = scatter(i + 17) > 0.72;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width="5"
              height="15"
              rx="2.5"
              fill={lit ? amber : "#4f81a3"}
              opacity={lit ? 0.9 : 0.55}
            />
          );
        })}
        <path
          fill="url(#ld-tower)"
          d="M640 660V404h170v256ZM654 404v-22l8-18 8 18v22Zm52 0v-22l8-18 8 18v22Zm52 0v-22l8-18 8 18v22ZM640 404v-5h170v5Z"
        />
        <path
          d="M640 462h170M640 520h170"
          stroke="#2f6189"
          strokeWidth="1.5"
          opacity=".7"
        />
        {times(18, (i) => {
          const lit = scatter(i + 7) > 0.36;
          return (
            <path
              key={i}
              d={lancet(
                653 + (i % 6) * 25,
                420 + Math.floor(i / 6) * 58,
                12,
                30,
              )}
              fill={lit ? "url(#ld-glass)" : "#2c5a7c"}
              opacity={lit ? 1 : 0.6}
            />
          );
        })}
        <path d="M0 524H580V660H0Z" fill="#071523" />
        <path d="M0 524h580v2.5H0Z" fill="#4f81a3" opacity=".6" />
        <path
          d={times(24, (i) => `M${12 + i * 24} 527v40`).join("")}
          stroke="#0f2a40"
          strokeWidth="6"
        />
        <circle cx="300" cy="402" r="62" fill="url(#ld-lamp)" />
        <path
          d="M297.5 524V424h5v100ZM291 519l3-9h12l3 9ZM285 524v-5h30v5ZM293 426h14l-2-6h-10ZM286 396l14-11 14 11ZM299 386v-8h2v8Z"
          fill="#071523"
        />
        <path d="M289 396h22l-4 24h-14Z" fill="url(#ld-glass)" />
        <path
          d="M300 396v24M289 396h22l-4 24h-14Z"
          fill="none"
          stroke="#071523"
          strokeWidth="1.5"
        />
      </g>
    </>
  );
}
