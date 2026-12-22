import type { ReactNode } from "react";
import type { journey } from "@/data/journey";
import styles from "./StoryScene.module.css";

type SceneId = (typeof journey)[number]["id"];

const mint = "#74d3ac";
const amber = "#ffc27a";

/** Even spacing for windows, planks and stars. */
const times = <T,>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index));
/** Same scatter on the server and in the browser. */
const scatter = (seed: number) => {
  const x = Math.sin(seed * 91.7) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

function Stars({
  count,
  seed,
  floor,
}: {
  count: number;
  seed: number;
  floor: number;
}) {
  return times(count, (i) => (
    <circle
      key={i}
      cx={Math.round(scatter(seed + i) * 800)}
      cy={Math.round(scatter(seed + i + 50) * floor)}
      r={scatter(seed + i + 99) > 0.8 ? 1.9 : 1.1}
      fill="#fff"
      opacity={0.25 + scatter(seed + i + 20) * 0.6}
    />
  ));
}

const dome = (x: number, y: number, r: number) =>
  `M${x - r} ${y}C${x - r * 1.35} ${y - r * 0.95} ${x - r * 0.4} ${y - r * 1.25} ${x} ${y - r * 1.85}C${x + r * 0.4} ${y - r * 1.25} ${x + r * 1.35} ${y - r * 0.95} ${x + r} ${y}Z`;

/** Morning in Aurangabad: the Bibi Ka Maqbara, and a first screen of code. */
function Aurangabad() {
  const minaret = (x: number, height: number, w: number) => (
    <path
      key={x}
      d={`M${x - w} 430V${430 - height}H${x + w}V430ZM${x - w * 1.7} ${430 - height * 0.62}h${w * 3.4}v7h${-w * 3.4}zM${x - w * 1.7} ${430 - height}h${w * 3.4}v8h${-w * 3.4}z${dome(x, 430 - height, w * 1.15)}`}
    />
  );
  const code = [
    [0, 74, mint],
    [18, 120, "#cfe3dc"],
    [18, 60, amber],
    [36, 138, "#cfe3dc"],
    [36, 84, mint],
    [18, 42, "#cfe3dc"],
    [0, 96, amber],
  ] as const;
  return (
    <>
      <circle className={styles.far} cx="520" cy="330" r="86" fill="#ffe2b8" />
      <circle
        className={styles.far}
        cx="520"
        cy="330"
        r="190"
        fill="#ffd29a"
        opacity=".16"
      />
      <path
        className={styles.far}
        d="M0 410C120 350 210 372 330 398S560 350 800 396V600H0Z"
        fill="#5f6f6a"
        opacity=".55"
      />
      <g className={styles.mid} fill="#233f42">
        {minaret(330, 236, 9)}
        {minaret(710, 236, 9)}
        {minaret(398, 188, 7)}
        {minaret(642, 188, 7)}
        <path
          d={`M424 430V322H616V430ZM448 322V296H592V322ZM470 300v-14h100v14z${dome(520, 288, 48)}${dome(442, 322, 15)}${dome(598, 322, 15)}`}
        />
        <path d="M519 199v-22h2v22z" />
        <path
          d="M492 430v-62c0-20 14-30 28-40 14 10 28 20 28 40v62zM440 430v-40c0-10 6-15 12-20 6 5 12 10 12 20v40zM576 430v-40c0-10 6-15 12-20 6 5 12 10 12 20v40z"
          fill="#122629"
        />
      </g>
      <path className={styles.mid} d="M0 428H800V600H0Z" fill="#17302f" />
      <g className={styles.near}>
        <path d="M0 520H800V640H0Z" fill="#0a1417" />
        <path
          d="M92 318h286a12 12 0 0 1 12 12v184H80V330a12 12 0 0 1 12-12z"
          fill="#1b2b31"
        />
        <path d="M94 332h282v170H94z" fill="#0b1519" />
        <path d="M52 514h366l18 20H34z" fill="#2b3f46" />
        {code.map(([indent, width, color], i) => (
          <rect
            key={i}
            x={116 + indent}
            y={352 + i * 20}
            width={width}
            height="7"
            rx="3.5"
            fill={color}
          />
        ))}
      </g>
    </>
  );
}

/** London at night, with a network drawn among the stars. */
function London() {
  const layers = [3, 5, 5, 2].map((count, column) =>
    times(
      count,
      (i) => [150 + column * 96, 150 + (i - (count - 1) / 2) * 46] as const,
    ),
  );
  return (
    <>
      <Stars count={46} seed={3} floor={300} />
      <circle className={styles.far} cx="664" cy="104" r="34" fill="#f2f6ff" />
      <g className={styles.far} stroke={mint}>
        {layers
          .slice(1)
          .flatMap((to, column) =>
            layers[column].flatMap((a, i) =>
              to.map((b, j) => (
                <path
                  key={`${column}-${i}-${j}`}
                  d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}
                  strokeWidth="1"
                  opacity=".34"
                />
              )),
            ),
          )}
        {layers.flat().map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r="6.5"
            fill="#0d2230"
            strokeWidth="2.5"
          />
        ))}
      </g>
      <g className={styles.mid} fill="#1c3a52">
        <path d="M0 440V372h46v-30h52v44h40v-70h38v56h60v-34h44v40h70v-58h30v52h58V300l22-122 22 122v72h60v-46h48v60h40v-76c0-30 12-52 26-66 14 14 26 36 26 66v66h48v-40h70v104z" />
      </g>
      <g className={styles.mid}>
        <circle
          cx="112"
          cy="352"
          r="86"
          fill="none"
          stroke="#4c7ea6"
          strokeWidth="4"
        />
        {times(16, (i) => {
          const a = (i / 16) * Math.PI * 2;
          const x = Math.round(112 + Math.cos(a) * 86);
          const y = Math.round(352 + Math.sin(a) * 86);
          return (
            <g key={i}>
              <path
                d={`M112 352L${x} ${y}`}
                stroke="#4c7ea6"
                strokeWidth="1"
                opacity=".6"
              />
              <circle cx={x} cy={y} r="5" fill="#a9d4f5" />
            </g>
          );
        })}
        <path
          d="M112 352L74 452M112 352L150 452"
          stroke="#4c7ea6"
          strokeWidth="6"
        />
      </g>
      <path d="M0 446H800V600H0Z" fill="#0b1a27" />
      <g className={styles.near}>
        <path
          d="M578 600V214h56v386zM570 214l8-14h56l8 14zM582 200l24-82 24 82z"
          fill="#18384f"
        />
        <path d="M605 122v-26h2v26z" fill="#18384f" />
        <circle cx="606" cy="244" r="21" fill={amber} />
        <path
          d="M606 244v-14M606 244l9 6"
          stroke="#18384f"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {times(9, (i) => (
          <path
            key={i}
            d={`M590 ${284 + i * 24}v14M606 ${284 + i * 24}v14M622 ${284 + i * 24}v14`}
            stroke="#4d7c9c"
            strokeWidth="4"
          />
        ))}
        <path
          d="M640 600V402h160v198zM660 402v-24l10-16 10 16v24zM716 402v-24l10-16 10 16v24zM772 402v-24l10-16 10 16v24z"
          fill="#18384f"
        />
        {times(15, (i) => (
          <rect
            key={i}
            x={656 + (i % 5) * 28}
            y={424 + Math.floor(i / 5) * 36}
            width="11"
            height="20"
            rx="5"
            fill={amber}
            opacity={scatter(i + 7) > 0.4 ? 0.9 : 0.16}
          />
        ))}
      </g>
      {times(13, (i) => (
        <rect
          key={i}
          x={40 + scatter(i) * 500}
          y={466 + i * 9}
          width={30 + scatter(i + 30) * 90}
          height="2.5"
          rx="1"
          fill={i % 3 ? "#5d9ac7" : amber}
          opacity=".38"
        />
      ))}
    </>
  );
}

const loaf = (x: number, y: number, w: number) => (
  <g key={`${x}-${y}`}>
    <path
      d={`M${x} ${y}c0-${w * 0.42} ${w * 0.2}-${w * 0.5} ${w * 0.5}-${w * 0.5}s${w * 0.5} ${w * 0.08} ${w * 0.5} ${w * 0.5}z`}
      fill="#c9803f"
    />
    <path
      d={`M${x + w * 0.28} ${y - w * 0.38}l${w * 0.12} ${w * 0.2}M${x + w * 0.48} ${y - w * 0.42}l${w * 0.12} ${w * 0.22}M${x + w * 0.68} ${y - w * 0.36}l${w * 0.1} ${w * 0.18}`}
      stroke="#ffdca8"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </g>
);

/** The bakery before sunrise, and the side project that changed things. */
function Bakery() {
  return (
    <>
      <path d="M0 0H800V600H0Z" fill="#20130d" />
      <g className={styles.far}>
        {times(3, (i) => (
          <g key={i} transform={`translate(${170 + i * 230} 0)`}>
            <path d="M-120 420L-26 124H26L120 420Z" fill="url(#lamp)" />
            <path d="M-1.5 0h3v92h-3z" fill="#5b4334" />
            <path d="M-34 124c0-22 15-34 34-34s34 12 34 34z" fill="#3a271c" />
            <ellipse cx="0" cy="124" rx="34" ry="5" fill="#ffe3b3" />
          </g>
        ))}
      </g>
      <g className={styles.mid}>
        {[262, 366].map((y) => (
          <path key={y} d={`M60 ${y}H740v9H60z`} fill="#5a3a26" />
        ))}
        {times(6, (i) => loaf(84 + i * 110, 262, 84))}
        {times(5, (i) => (
          <g
            key={i}
            transform={`translate(${100 + i * 26} 366) rotate(${-7 + i * 3})`}
          >
            <rect
              x="-7"
              y="-92"
              width="15"
              height="92"
              rx="7.5"
              fill={i % 2 ? "#b8722f" : "#d39250"}
            />
          </g>
        ))}
        {times(4, (i) => loaf(276 + i * 114, 366, 92))}
      </g>
      <g className={styles.near}>
        <path d="M0 500H800V640H0Z" fill="#120a07" />
        <path d="M0 492H800v16H0z" fill="#7a4d2f" />
        <path
          d="M456 326h252a10 10 0 0 1 10 10v146H446V336a10 10 0 0 1 10-10z"
          fill="#2c3a3c"
        />
        <path d="M458 338h248v134H458z" fill="#0c1719" />
        <path d="M424 482h316l14 14H410z" fill="#43565a" />
        {[34, 52, 44, 70, 62, 92].map((h, i) => (
          <rect
            key={i}
            x={482 + i * 34}
            y={456 - h}
            width="20"
            height={h}
            rx="3"
            fill={mint}
            opacity={0.5 + i * 0.1}
          />
        ))}
        <path
          d="M492 410L526 390 560 396 594 370 628 376 662 350"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {loaf(120, 494, 150)}
        {loaf(236, 494, 120)}
      </g>
    </>
  );
}

/** Dusk at the school in Parbhani. The building follows the real one. */
function School() {
  const bay = (x: number, y: number, key: string) => (
    <rect
      key={key}
      x={x}
      y={y}
      width="40"
      height="32"
      fill={scatter(x + y) > 0.36 ? amber : "#4b3a3c"}
      opacity=".92"
    />
  );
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
  ];
  const palm = (x: number, y: number, s: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#0e1a1a">
      <path d="M-7 0C2-70-6-130 3-200L13-200C6-130 14-70 9 0Z" />
      <g transform="translate(8 -200)">
        {fronds.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </g>
  );
  return (
    <>
      <circle className={styles.far} cx="250" cy="356" r="70" fill="#ffd9a0" />
      <circle
        className={styles.far}
        cx="250"
        cy="356"
        r="180"
        fill="#ffb46b"
        opacity=".2"
      />
      <path
        className={styles.far}
        d="M330 150q12-12 24 0 12-12 24 0M410 118q9-9 18 0 9-9 18 0M286 196q8-8 16 0 8-8 16 0"
        fill="none"
        stroke="#51363c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className={styles.mid}>
        <path
          d="M176 496V300h168l56-44 56 44h114V262h170v234z"
          fill="#7b5b57"
        />
        <path d="M344 300l56-44 56 44z" fill="#94706a" />
        <circle
          cx="400"
          cy="284"
          r="11"
          fill="#2c4d78"
          stroke="#ffd9a0"
          strokeWidth="2"
        />
        <path
          d="M176 296h168v6H176zM456 296h114v6H456zM176 362h394v5H176zM176 428h394v5H176z"
          fill="#a9857c"
        />
        {[318, 384, 448].map((y) =>
          times(7, (i) => bay(192 + i * 53, y, `${y}-${i}`)),
        )}
        <path d="M604 262v-66a51 14 0 0 1 102 0v66z" fill="#5c4246" />
        <path
          d="M604 214h102M604 232h102"
          stroke="#c98a5f"
          strokeWidth="4"
          strokeDasharray="9 7"
        />
        <ellipse cx="655" cy="196" rx="51" ry="13" fill="#79595a" />
        {[318, 384, 448].map((y) =>
          times(2, (i) => bay(606 + i * 62, y, `t${y}-${i}`)),
        )}
      </g>
      <g className={styles.near}>
        <path d="M0 492C200 478 600 478 800 492V640H0Z" fill="#1a2523" />
        <path
          d="M330 640C356 560 380 520 392 484h20c12 36 40 76 70 156z"
          fill="#d9a06a"
          opacity=".34"
        />
        {palm(74, 516, 1.35)}
        {palm(160, 512, 0.95)}
      </g>
    </>
  );
}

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
const tree = grow(400, 250, -Math.PI / 2, 62, 5, 1);

/** Evaradh: a tree growing out of the first product. */
function Evaradh() {
  return (
    <>
      <Stars count={30} seed={200} floor={420} />
      {[250, 190, 130].map((r) => (
        <circle
          key={r}
          className={styles.far}
          cx="400"
          cy="150"
          r={r}
          fill={mint}
          opacity=".075"
        />
      ))}
      <path d="M0 520C200 496 600 496 800 520V600H0Z" fill="#0a1b18" />
      <g className={styles.mid} fill="none" strokeLinecap="round">
        {tree.map((twig, i) => (
          <path key={i} d={twig.d} stroke={mint} strokeWidth={twig.width} />
        ))}
        {tree.map(
          (twig, i) =>
            twig.tip && (
              <circle
                key={i}
                cx={twig.tip[0]}
                cy={twig.tip[1]}
                r={5 + scatter(i) * 5}
                fill={i % 5 ? "#b9f3d9" : amber}
              />
            ),
        )}
      </g>
      <g className={styles.near}>
        {/* Lifted so the phone ends above the caption. */}
        <g transform="translate(0 -80)">
          <rect
            x="318"
            y="322"
            width="164"
            height="238"
            rx="28"
            fill="#0a1112"
            stroke="#55706a"
            strokeWidth="3"
          />
          <rect
            x="328"
            y="332"
            width="144"
            height="218"
            rx="20"
            fill="#f7f6f2"
          />
          <rect x="342" y="352" width="26" height="26" rx="7" fill="#24473d" />
          <path d="M355 357l3.5 8 3.5 0-7 8-7-8 3.5 0z" fill={amber} />
          <rect x="376" y="361" width="62" height="8" rx="4" fill="#10202b" />
          <rect x="342" y="394" width="88" height="9" rx="4.5" fill="#10202b" />
          <rect x="342" y="416" width="116" height="26" rx="8" fill="#24473d" />
          <rect x="342" y="452" width="116" height="34" rx="8" fill="#dfe9e2" />
          <rect x="342" y="496" width="54" height="50" rx="8" fill="#e6ebe6" />
          <rect x="404" y="496" width="54" height="50" rx="8" fill="#e6ebe6" />
        </g>
      </g>
    </>
  );
}

/** An open door on the horizon. */
function Next() {
  return (
    <>
      <Stars count={90} seed={400} floor={400} />
      <g className={styles.far} fill="none" strokeLinecap="round" opacity=".5">
        <path
          d="M-40 210C140 90 300 280 470 170S720 90 860 180"
          stroke="#3aa07c"
          strokeWidth="54"
          opacity=".34"
        />
        <path
          d="M-40 160C160 60 320 210 500 110S740 60 860 120"
          stroke="#6aa9d6"
          strokeWidth="34"
          opacity=".3"
        />
      </g>
      <path
        className={styles.far}
        d="M0 440L130 340 230 410 350 310 470 420 590 330 700 404 800 350V600H0Z"
        fill="#12303a"
      />
      <path
        className={styles.mid}
        d="M0 476C180 420 300 452 430 440S680 420 800 462V600H0Z"
        fill="#0d2229"
      />
      <g className={styles.mid}>
        <ellipse
          cx="438"
          cy="452"
          rx="150"
          ry="22"
          fill="#ffe2ae"
          opacity=".22"
        />
        <path d="M400 452V318h76v134z" fill="#fff3d9" />
        <path d="M400 318l-46-16v164l46-14z" fill="#2c4d50" />
        <circle cx="392" cy="388" r="3.5" fill={amber} />
        <path
          d="M396 452V314h84v138"
          fill="none"
          stroke="#49706f"
          strokeWidth="7"
        />
      </g>
      <g className={styles.near}>
        <path
          d="M404 452h68c10 40 90 90 170 188H190c100-90 200-140 214-188z"
          fill="#ffe2ae"
          opacity=".26"
        />
        <path
          d="M0 560C160 520 240 560 330 640H0ZM800 540C680 520 600 560 560 640H800Z"
          fill="#061013"
        />
      </g>
    </>
  );
}

const scenes: Record<
  SceneId,
  { sky: [string, string, string]; art: () => ReactNode }
> = {
  foundation: { sky: ["#16353f", "#6f8580", "#f0b780"], art: Aurangabad },
  london: { sky: ["#071220", "#12304a", "#2c5a7c"], art: London },
  unexpected: { sky: ["#20130d", "#20130d", "#3a2216"], art: Bakery },
  home: { sky: ["#3b3350", "#b0685c", "#ffbe7d"], art: School },
  evaradh: { sky: ["#06110f", "#0e2d27", "#1d5a4a"], art: Evaradh },
  next: { sky: ["#050b14", "#0b2430", "#1b4a52"], art: Next },
};

/** An illustration for one chapter. Its layers drift apart as it scrolls. */
export function StoryScene({ id }: { id: SceneId }) {
  const { sky, art: Art } = scenes[id];
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset=".45" stopColor={sky[1]} />
          <stop offset=".78" stopColor={sky[2]} />
        </linearGradient>
        {id === "unexpected" && (
          <linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".25" stopColor="#ffd08a" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffb45e" stopOpacity="0" />
          </linearGradient>
        )}
      </defs>
      <path d="M0 0H800V600H0Z" fill={`url(#sky-${id})`} />
      <Art />
    </svg>
  );
}
