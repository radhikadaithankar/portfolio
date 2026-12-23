import {
  Fade,
  Halo,
  Stars,
  amber,
  bird,
  dome,
  draw,
  lens,
  mint,
  times,
} from "./kit";
import styles from "./scenes.module.css";

const slate = "#7aa6bd";
const paper = "#d5e6df";

/** One row of the editor: its indent, then each word as a length and a colour. */
const code: [number, ...[number, string][]][] = [
  [0, [34, mint], [58, paper]],
  [1, [22, slate], [74, paper], [30, amber]],
  [2, [50, paper], [40, mint]],
  [2, [26, amber], [88, paper]],
  [1, [18, slate]],
  [0],
  [0, [34, mint], [46, paper]],
  [1, [64, paper], [42, amber]],
  [1, [24, slate]],
];

/** A tapering tower on the platform, with two balconies and a domed cap. */
const minaret = (x: number, height: number, w: number) => {
  const top = 406 - height;
  const ring = (y: number) =>
    draw`M${x - w * 1.8} ${y}h${w * 3.6}v5h${-w * 0.8}l${-w * 0.4} 5h${-w * 1.2}l${-w * 0.4}-5h${-w * 0.8}z`;
  return draw`M${x - w} 406L${x - w * 0.78} ${top}h${w * 1.56}L${x + w} 406Z${ring(top + height * 0.52)}${ring(top)}M${x - w * 0.6} ${top}v-13h${w * 1.2}v13z${dome(x, top - 12, w * 0.95)}M${x - 0.8} ${top - 12 - w * 1.7}v${-w}h1.6v${w}z`;
};

/** A pointed arch standing on (x, y). */
const arch = (x: number, y: number, w: number, h: number) =>
  draw`M${x - w} ${y}V${y - h * 0.58}C${x - w} ${y - h * 0.82} ${x - w * 0.4} ${y - h * 0.9} ${x} ${y - h}C${x + w * 0.4} ${y - h * 0.9} ${x + w} ${y - h * 0.82} ${x + w} ${y - h * 0.58}V${y}Z`;

/** A cypress, `gap` out from the water's edge at depth y. `side` is -1 or 1. */
const cypress = (side: number, y: number, gap: number, h: number) => {
  const x = 520 + side * (15 + (y - 432) * 0.79 + gap);
  const w = h * 0.12;
  return draw`M${x - w} ${y}C${x - w * 1.5} ${y - h * 0.45} ${x - w * 0.5} ${y - h * 0.86} ${x} ${y - h}C${x + w * 0.5} ${y - h * 0.86} ${x + w * 1.5} ${y - h * 0.45} ${x + w} ${y}Z`;
};
/** Depth, distance from the water and height of each pair, far to near. */
const avenue = [
  [444, 9, 34],
  [458, 15, 50],
  [478, 23, 72],
  [506, 34, 102],
  [546, 50, 142],
] as const;

/** Dawn in Aurangabad: the Bibi Ka Maqbara, and a first screen of code. */
export function Aurangabad() {
  return (
    <>
      <defs>
        <Fade
          id="au-sky"
          stops={[
            [0, "#0e2437"],
            [0.27, "#31536b"],
            [0.47, "#8d7f90"],
            [0.61, "#e6a68b"],
            [0.72, "#ffd6a4"],
          ]}
        />
        <Halo id="au-sun" color="#ffe9c2" strength={0.95} />
        <radialGradient id="au-disc">
          <stop offset=".55" stopColor="#fff5df" />
          <stop offset="1" stopColor="#ffd7a1" />
        </radialGradient>
        <Fade
          id="au-cloud"
          stops={[
            [0, "#6d6a88"],
            [1, "#ffc9a3"],
          ]}
        />
        <Fade
          id="au-stone"
          stops={[
            [0, "#33525c"],
            [1, "#1c3438"],
          ]}
        />
        <Fade
          id="au-mist"
          stops={[
            [0, "#ffd6a4", 0],
            [1, "#ffd6a4", 0.42],
          ]}
        />
        <Fade
          id="au-lawn"
          stops={[
            [0, "#2b4a44"],
            [0.5, "#15292b"],
          ]}
        />
        <Fade
          id="au-water"
          stops={[
            [0, "#ffe6bd"],
            [0.4, "#d7a58e"],
            [1, "#3f6068"],
          ]}
        />
        <Fade
          id="au-lid"
          stops={[
            [0, "#263c43"],
            [1, "#14222a"],
          ]}
        />
        <Fade
          id="au-screen"
          stops={[
            [0, "#0e1b20"],
            [1, "#091114"],
          ]}
        />
        <Halo id="au-spill" color={mint} strength={0.34} />
      </defs>
      <path d="M0 0H800V600H0Z" fill="url(#au-sky)" />
      <Stars count={16} seed={31} floor={170} />
      <g className={styles.far}>
        <circle cx="520" cy="352" r="340" fill="url(#au-sun)" />
        <circle cx="520" cy="356" r="122" fill="url(#au-disc)" />
        <g fill="url(#au-cloud)">
          <path d={lens(40, 214, 330, 9)} opacity=".7" />
          <path d={lens(150, 238, 250, 6)} opacity=".5" />
          <path d={lens(560, 176, 280, 8)} opacity=".62" />
          <path d={lens(640, 262, 220, 7)} opacity=".66" />
          <path d={lens(250, 128, 190, 5)} opacity=".4" />
          <path d={lens(-60, 300, 260, 8)} opacity=".6" />
        </g>
        <path
          d={`${bird(214, 158, 1)}${bird(244, 172, 0.8)}${bird(188, 180, 0.7)}${bird(270, 150, 0.6)}`}
          fill="none"
          stroke="#2b3f52"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".7"
        />
        <path
          d="M0 418C90 372 170 380 250 398S420 372 520 392 700 372 800 404V600H0Z"
          fill="#93818c"
          opacity=".6"
        />
        <path
          d="M0 428C120 400 200 414 300 420S520 404 640 414 760 410 800 420V600H0Z"
          fill="#5d6c72"
          opacity=".75"
        />
      </g>
      <g className={styles.mid}>
        <path
          d={`${minaret(410, 150, 6)}${minaret(630, 150, 6)}`}
          fill="#4a6670"
        />
        <path
          fill="url(#au-stone)"
          d={`${minaret(344, 204, 9)}${minaret(696, 204, 9)}M334 432V410h372v22ZM331 404h378v7H331ZM436 408V314H604V408ZM478 408V292H562V408ZM474 288h92v6h-92ZM488 292V274h64v18Z${dome(520, 276, 45)}M519 196v-30h2v30ZM516.5 180a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0ZM436 314v-8h20v8Zm148 0v-8h20v8Z${dome(446, 307, 12)}${dome(594, 307, 12)}M477 292v-16h3v16Zm83 0v-16h3v16Z`}
        />
        <path
          fill="#102427"
          d={`${arch(520, 408, 27, 98)}${arch(458, 408, 11, 40)}${arch(582, 408, 11, 40)}${arch(458, 358, 11, 34)}${arch(582, 358, 11, 34)}${times(15, (i) => arch(352 + i * 24, 432, 6, 16)).join("")}`}
        />
        <path
          d={`${arch(520, 408, 27, 98)}`}
          fill="none"
          stroke="#57777c"
          strokeWidth="1.5"
          opacity=".7"
        />
        <path
          d={`${dome(520, 276, 45)}${dome(446, 307, 12)}${dome(594, 307, 12)}`}
          fill="none"
          stroke="#ffdcae"
          strokeWidth="1.5"
          opacity=".4"
        />
        <path d="M0 366H800V434H0Z" fill="url(#au-mist)" />
        <path d="M0 432H800V640H0Z" fill="url(#au-lawn)" />
        <path d="M505 432h30L668 600H372Z" fill="url(#au-water)" />
        <path
          d="M505 432L372 600M535 432L668 600"
          stroke="#f7dcb6"
          strokeWidth="2"
          opacity=".5"
        />
        <path
          d="M512 446h16M506 462h28M496 484h22M514 500h38M478 520h30M520 540h46"
          stroke="#fff3da"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity=".55"
        />
        <path
          fill="#0d2022"
          d={avenue
            .flatMap(([y, gap, h]) => [
              cypress(-1, y, gap, h),
              cypress(1, y, gap, h),
            ])
            .join("")}
        />
      </g>
      <g className={styles.near}>
        <path d="M0 522H800V660H0Z" fill="#081215" />
        <path d="M0 522H800v2.5H0Z" fill="#5a7c7c" opacity=".55" />
        <ellipse cx="236" cy="532" rx="250" ry="15" fill="url(#au-spill)" />
        <path
          d="M92 318h286a12 12 0 0 1 12 12v184H80V330a12 12 0 0 1 12-12z"
          fill="url(#au-lid)"
        />
        <path
          d="M92 318h286a12 12 0 0 1 12 12v8a12 12 0 0 0-12-12H92a12 12 0 0 0-12 12v-8a12 12 0 0 1 12-12z"
          fill="#4d6a70"
          opacity=".6"
        />
        <rect
          x="94"
          y="332"
          width="282"
          height="170"
          rx="4"
          fill="url(#au-screen)"
        />
        <path
          d="M94 336a4 4 0 0 1 4-4h274a4 4 0 0 1 4 4v15H94z"
          fill="#13242a"
        />
        <circle cx="107" cy="341.5" r="3" fill="#f58f7c" />
        <circle cx="117" cy="341.5" r="3" fill={amber} />
        <circle cx="127" cy="341.5" r="3" fill={mint} />
        <rect x="146" y="336" width="62" height="11" rx="5.5" fill="#20353c" />
        {code.map(([indent, ...words], row) => {
          let x = 126 + indent * 16;
          const y = 364 + row * 14.5;
          return (
            <g key={row}>
              <rect
                x="104"
                y={y + 1}
                width="8"
                height="4"
                rx="2"
                fill="#56727a"
                opacity=".6"
              />
              {words.map(([width, color], i) => {
                const start = x;
                x += width + 7;
                return (
                  <rect
                    key={i}
                    x={start}
                    y={y}
                    width={width}
                    height="6"
                    rx="3"
                    fill={color}
                  />
                );
              })}
              {row === code.length - 1 && (
                <rect
                  className={styles.blink}
                  x={x}
                  y={y - 2.5}
                  width="6"
                  height="11"
                  rx="1"
                  fill={mint}
                />
              )}
            </g>
          );
        })}
        <path d="M300 332h72a4 4 0 0 1 4 4v96z" fill="#fff" opacity=".035" />
        <path d="M52 514h366l18 20H34z" fill="#2a3e45" />
        <path d="M52 514h366l2 2.5H50z" fill="#6f8f93" opacity=".7" />
        <path d="M196 520h78l3 6h-84z" fill="#1c2c32" />
      </g>
    </>
  );
}
