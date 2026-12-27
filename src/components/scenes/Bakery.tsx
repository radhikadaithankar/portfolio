import { Fade, Halo, delay, draw, mint, scatter, tenth, times } from "./kit";
import styles from "./scenes.module.css";

const cream = "#ffe6bd";

/** A tin loaf with three cuts, standing on (x, y). */
const loaf = (x: number, y: number, w: number) => (
  <g key={`${x}-${y}`}>
    <path
      d={draw`M${x} ${y}c0-${w * 0.42} ${w * 0.2}-${w * 0.5} ${w * 0.5}-${w * 0.5}s${w * 0.5} ${w * 0.08} ${w * 0.5} ${w * 0.5}z`}
      fill="url(#bk-crust)"
    />
    <path
      d={draw`M${x + w * 0.1} ${y - w * 0.3}c${w * 0.06}-${w * 0.12} ${w * 0.18}-${w * 0.17} ${w * 0.34}-${w * 0.17}`}
      fill="none"
      stroke="#ffe0ad"
      strokeWidth="2"
      strokeLinecap="round"
      opacity=".5"
    />
    <path
      d={draw`M${x + w * 0.3} ${y - w * 0.38}l${w * 0.11} ${w * 0.2}M${x + w * 0.49} ${y - w * 0.42}l${w * 0.11} ${w * 0.22}M${x + w * 0.68} ${y - w * 0.37}l${w * 0.1} ${w * 0.19}`}
      stroke={cream}
      strokeWidth={tenth(w * 0.04)}
      strokeLinecap="round"
    />
  </g>
);

/** A round sourdough with a leaf cut into it. */
const boule = (x: number, y: number, r: number) => (
  <g key={`${x}-${y}`}>
    <path
      d={draw`M${x - r} ${y}a${r} ${r * 0.86} 0 0 1 ${r * 2} 0z`}
      fill="url(#bk-crust)"
    />
    <path
      d={draw`M${x - r * 0.5} ${y - r * 0.22}q${r * 0.5}-${r * 0.6} ${r} 0M${x - r * 0.28} ${y - r * 0.4}l${r * 0.1} ${r * 0.16}M${x} ${y - r * 0.52}v${r * 0.2}M${x + r * 0.28} ${y - r * 0.4}l-${r * 0.1} ${r * 0.16}`}
      fill="none"
      stroke={cream}
      strokeWidth={tenth(r * 0.07)}
      strokeLinecap="round"
    />
  </g>
);

const croissant = (x: number, y: number, s: number) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M0 0C2-20 22-36 50-36S98-20 100 0C92-8 82-9 74-3 68-12 60-16 50-16S32-12 26-3C18-9 8-8 0 0Z"
      fill="url(#bk-crust)"
    />
    <path
      d="M24-26q6 8 4 20M38-33q5 8 4 17M50-36v20M62-33q-5 8-4 17M76-26q-6 8-4 20"
      fill="none"
      stroke="#8f5425"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity=".7"
    />
  </g>
);

const bars = [30, 46, 38, 62, 54, 80, 96];

/** The bakery before sunrise, and the side project that changed things. */
export function Bakery() {
  return (
    <>
      <defs>
        <Fade
          id="bk-wall"
          stops={[
            [0, "#2e1b12"],
            [1, "#1b0f0a"],
          ]}
        />
        <Halo id="bk-warm" color="#ffb869" strength={0.3} />
        <Halo id="bk-bulb" color="#ffd596" strength={0.75} />
        <Fade
          id="bk-cone"
          stops={[
            [0, "#ffd596", 0.4],
            [1, "#ffb45e", 0],
          ]}
        />
        <Fade
          id="bk-shade"
          stops={[
            [0, "#5b3f2b"],
            [1, "#2c1c13"],
          ]}
        />
        <Fade
          id="bk-crust"
          stops={[
            [0, "#f3b56c"],
            [0.55, "#cf8743"],
            [1, "#9c5a28"],
          ]}
        />
        <Fade
          id="bk-wood"
          stops={[
            [0, "#96633c"],
            [1, "#5c3a24"],
          ]}
        />
        <Fade
          id="bk-under"
          stops={[
            [0, "#000", 0.42],
            [1, "#000", 0],
          ]}
        />
        <Fade
          id="bk-front"
          stops={[
            [0, "#2a170e"],
            [1, "#120a07"],
          ]}
        />
        <Fade
          id="bk-lid"
          stops={[
            [0, "#35474a"],
            [1, "#1d292c"],
          ]}
        />
        <Fade
          id="bk-bar"
          stops={[
            [0, "#9af0cb"],
            [1, "#3f9f7b"],
          ]}
        />
        <Halo id="bk-spill" color={mint} strength={0.3} />
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#bk-wall)" />
      <path
        d={`${times(9, (row) => `M0 ${24 + row * 26}H800`).join("")}${times(
          9,
          (row) =>
            times(
              11,
              (i) => `M${(row % 2 ? 40 : 0) + i * 80} ${24 + row * 26}v-26`,
            ).join(""),
        ).join("")}`}
        stroke="#fff"
        strokeWidth="1"
        opacity=".045"
      />
      <circle cx="448" cy="230" r="460" fill="url(#bk-warm)" />
      <g className={styles.far}>
        {times(3, (i) => (
          <g key={i} transform={`translate(${236 + i * 212} 0)`}>
            <path d="M-132 470L-30 122H30L132 470Z" fill="url(#bk-cone)" />
            <path
              d="M-70 470L-18 122H18L70 470Z"
              fill="url(#bk-cone)"
              opacity=".6"
            />
            <circle cx="0" cy="128" r="120" fill="url(#bk-bulb)" />
            <path d="M-1.2 -30h2.4v124h-2.4z" fill="#6a4c38" />
            <path
              d="M-36 124c0-23 15-35 36-35s36 12 36 35z"
              fill="url(#bk-shade)"
            />
            <path
              d="M-33 112c4-13 16-19 33-19"
              fill="none"
              stroke="#a57c58"
              strokeWidth="1.5"
              opacity=".7"
            />
            <path d="M-6 89h12l-2-6h-8z" fill="#2c1c13" />
            <ellipse cx="0" cy="124" rx="35" ry="4.6" fill="#fff0cc" />
          </g>
        ))}
        <circle cx="342" cy="160" r="31" fill="#3a2418" />
        <circle cx="342" cy="160" r="26" fill="#ecd9b6" />
        <path
          d={times(12, (i) => {
            const a = (i / 12) * Math.PI * 2;
            const at = (r: number) =>
              `${(342 + Math.cos(a) * r).toFixed(1)} ${(160 + Math.sin(a) * r).toFixed(1)}`;
            return `M${at(21)}L${at(24)}`;
          }).join("")}
          stroke="#6b4a33"
          strokeWidth="1.5"
        />
        <path
          d="M342 160l6 10M342 160l15-9"
          stroke="#3a2418"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="342" cy="160" r="2.6" fill="#3a2418" />
      </g>
      <g className={styles.mid}>
        {[262, 366].map((y) => (
          <g key={y}>
            <path d={`M56 ${y + 10}H744v16H56z`} fill="url(#bk-under)" />
            <path d={`M56 ${y}H744v10H56z`} fill="url(#bk-wood)" />
            <path d={`M56 ${y}H744v2H56z`} fill="#c99468" opacity=".8" />
            <path
              d={`M96 ${y + 10}h16l-16 18zM392 ${y + 10}h16l-16 18zM688 ${y + 10}h16l-16 18z`}
              fill="#4a2f1e"
            />
          </g>
        ))}
        <path d="M70 262l8-58h100l8 58z" fill="#7a5132" />
        <path
          d="M74 232h108M77 216h102M72 247h112M96 204l-6 58M128 204v58M160 204l6 58"
          stroke="#56361f"
          strokeWidth="2"
          opacity=".8"
        />
        {times(5, (i) => (
          <g
            key={i}
            transform={`translate(${92 + i * 18} 214) rotate(${-10 + i * 5})`}
          >
            <rect
              x="-8"
              y="-96"
              width="16"
              height="104"
              rx="8"
              fill="url(#bk-crust)"
            />
            <path
              d="M-4 -80l8 8M-4 -60l8 8M-4 -40l8 8M-4 -20l8 8"
              stroke={cream}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path d="M70 262l3-24h110l3 24z" fill="#8d5f3c" />
        <path
          d="M73 238h110M88 238l-3 24M108 238l-1 24M128 238v24M148 238l1 24M168 238l3 24"
          stroke="#56361f"
          strokeWidth="2"
          opacity=".7"
        />
        {loaf(214, 262, 96)}
        {loaf(318, 262, 96)}
        {boule(474, 262, 46)}
        {boule(574, 262, 46)}
        {loaf(640, 262, 92)}
        {croissant(74, 366, 0.92)}
        {croissant(176, 366, 0.92)}
        {croissant(125, 334, 0.92)}
        {boule(338, 366, 50)}
        {loaf(398, 366, 96)}
        {times(9, (i) => (
          <circle
            key={i}
            className={styles.twinkle}
            style={delay(scatter(i + 3) * 5)}
            cx={Math.round(110 + scatter(i + 40) * 580)}
            cy={Math.round(150 + scatter(i + 80) * 190)}
            r={tenth(1 + scatter(i + 9))}
            fill={cream}
            opacity=".5"
          />
        ))}
      </g>
      <g className={styles.near}>
        <path d="M0 506H800V680H0Z" fill="url(#bk-front)" />
        <path
          d={times(13, (i) => `M${30 + i * 62} 512v160`).join("")}
          stroke="#000"
          strokeWidth="2"
          opacity=".3"
        />
        <path d="M0 490H800v18H0z" fill="url(#bk-wood)" />
        <path d="M0 490H800v2.5H0z" fill="#d6a377" opacity=".85" />
        <ellipse cx="580" cy="499" rx="230" ry="9" fill="url(#bk-spill)" />
        <path d="M96 490l6-10h270l6 10z" fill="#b07a4c" />
        <path d="M102 480h270l1 2H101z" fill="#e0b184" opacity=".8" />
        {loaf(118, 481, 150)}
        {loaf(232, 481, 124)}
        <path
          d="M456 326h252a10 10 0 0 1 10 10v146H446V336a10 10 0 0 1 10-10z"
          fill="url(#bk-lid)"
        />
        <rect x="458" y="338" width="248" height="134" rx="3" fill="#0b1618" />
        <path
          d="M458 341a3 3 0 0 1 3-3h242a3 3 0 0 1 3 3v12H458z"
          fill="#142426"
        />
        <rect x="468" y="342.5" width="46" height="5" rx="2.5" fill="#3d5a5c" />
        <rect x="474" y="362" width="52" height="24" rx="5" fill="#15292b" />
        <rect x="481" y="368" width="20" height="4" rx="2" fill="#4f7374" />
        <rect x="481" y="376" width="32" height="5" rx="2.5" fill={mint} />
        <path
          d="M474 406h216M474 430h216M474 454h216"
          stroke="#fff"
          strokeWidth="1"
          opacity=".07"
        />
        {bars.map((h, i) => (
          <rect
            key={i}
            x={482 + i * 30}
            y={462 - h}
            width="18"
            height={h}
            rx="3"
            fill="url(#bk-bar)"
            opacity={(45 + i * 9) / 100}
          />
        ))}
        <path
          d="M491 422L521 404 551 410 581 384 611 390 641 362 671 344"
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="671" cy="344" r="9" fill="#fff" opacity=".18" />
        <circle cx="671" cy="344" r="4" fill="#fff" />
        <path d="M640 338h66v92z" fill="#fff" opacity=".03" />
        <path d="M424 482h316l14 14H410z" fill="#43565a" />
        <path d="M424 482h316l2 2.5H422z" fill="#8fa8a9" opacity=".7" />
      </g>
    </>
  );
}
