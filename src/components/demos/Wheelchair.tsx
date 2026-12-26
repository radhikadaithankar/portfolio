"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { onePointer } from "@/lib/one-pointer";
import { createStage, type Scene, type Stage } from "@/lib/stage";
import styles from "./demos.module.css";

/** Each gesture and the speed it sets for the left and right motors. */
const gestures = {
  stop: {
    label: "Hand level",
    result: "Stop",
    tilt: [0, 0],
    left: 0,
    right: 0,
  },
  forward: {
    label: "Tilt forward",
    result: "Drive forward",
    tilt: [0, -1],
    left: 1,
    right: 1,
  },
  back: {
    label: "Tilt back",
    result: "Reverse",
    tilt: [0, 1],
    left: -0.7,
    right: -0.7,
  },
  left: {
    label: "Tilt left",
    result: "Turn left",
    tilt: [-1, 0],
    left: -0.45,
    right: 0.45,
  },
  right: {
    label: "Tilt right",
    result: "Turn right",
    tilt: [1, 0],
    left: 0.45,
    right: -0.45,
  },
} as const;
type Gesture = keyof typeof gestures;

const keys: Record<string, Gesture> = {
  ArrowUp: "forward",
  ArrowDown: "back",
  ArrowLeft: "left",
  ArrowRight: "right",
  " ": "stop",
};

/** A short drive that plays until a visitor takes over. */
const tour: [Gesture, number][] = [
  ["forward", 2],
  ["left", 0.8],
  ["forward", 1.35],
  ["right", 0.75],
  ["forward", 1.3],
  ["right", 0.35],
  ["stop", 0],
];

function classify(x: number, y: number): Gesture {
  if (Math.hypot(x, y) < 0.28) return "stop";
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? "left" : "right";
  return y < 0 ? "forward" : "back";
}

type Chair = {
  x: number;
  y: number;
  angle: number;
  left: number;
  right: number;
  roll: number;
};

export function Wheelchair() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const gestureRef = useRef<Gesture>("stop");
  const driven = useRef(false);
  const [gesture, setGesture] = useState<Gesture>("stop");
  /** The motors are driven but a wall or a table stops the chair. */
  const [blocked, setBlocked] = useState(false);
  const [tilt, setTilt] = useState<[number, number]>([0, 0]);
  /** Arrow keys that are down, in the order they were pressed. */
  const held = useRef<string[]>([]);
  const [pointer] = useState(onePointer);
  /** Results are read out once the keyboard is in use, not during the tour. */
  const [spoken, setSpoken] = useState(false);

  function command(next: Gesture, lean?: [number, number]) {
    gestureRef.current = next;
    setGesture(next);
    setTilt(lean ?? ([...gestures[next].tilt] as [number, number]));
    stage.current?.wake();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const chair: Chair = {
      x: 0.16,
      y: 0.74,
      angle: -0.15,
      left: 0,
      right: 0,
      roll: 0,
    };
    const tracks: [number, number, number, number][] = [];
    let step = -1;
    let remaining = 0;
    let touring = false;
    let stuck = 0;
    let wasBlocked = false;

    function draw({ ctx, width, height, dt, palette, still }: Scene) {
      const unit = Math.min(width, height * 1.5) / 10;
      const w = width / unit;
      const h = height / unit;
      const tables = [
        { x: w * 0.5, y: h * 0.36, r: 0.95 },
        { x: w * 0.8, y: h * 0.74, r: 0.7 },
      ];

      if (touring && !driven.current) {
        remaining -= dt;
        if (remaining <= 0) {
          step++;
          if (step < tour.length) {
            remaining = tour[step][1];
            command(tour[step][0]);
          } else touring = false;
        }
      }

      const { left, right } = gestures[gestureRef.current];
      const ease = 1 - Math.exp(-dt * 7);
      chair.left += (left - chair.left) * ease;
      chair.right += (right - chair.right) * ease;
      const speed = ((chair.left + chair.right) / 2) * 2.1;
      const turn = ((chair.left - chair.right) / 2) * 3.6;
      const px = chair.x * w;
      const py = chair.y * h;
      let nx = px + Math.cos(chair.angle) * speed * dt;
      let ny = py + Math.sin(chair.angle) * speed * dt;
      const meant = Math.abs(speed * dt);
      chair.angle += turn * dt;
      const body = 0.72;
      nx = Math.max(body, Math.min(w - body, nx));
      ny = Math.max(body, Math.min(h - body, ny));
      for (const table of tables) {
        const d = Math.hypot(nx - table.x, ny - table.y);
        const clear = table.r + body;
        if (d < clear) {
          nx = table.x + ((nx - table.x) / d) * clear;
          ny = table.y + ((ny - table.y) / d) * clear;
        }
      }
      const moved = Math.hypot(nx - px, ny - py);
      // Stuck means driving and getting nowhere. A frame with no time in it
      // says nothing either way.
      if (gestureRef.current === "stop") stuck = 0;
      else if (dt) stuck = moved < meant * 0.35 ? stuck + dt : 0;
      if (stuck > 0.2 !== wasBlocked) {
        wasBlocked = !wasBlocked;
        setBlocked(wasBlocked);
      }
      chair.x = nx / w;
      chair.y = ny / h;
      chair.roll += speed * dt;
      const side: [number, number] = [
        -Math.sin(chair.angle) * 0.46,
        Math.cos(chair.angle) * 0.46,
      ];
      const mark: [number, number, number, number] = [
        (nx - side[0]) / w,
        (ny - side[1]) / h,
        (nx + side[0]) / w,
        (ny + side[1]) / h,
      ];
      const lastMark = tracks.at(-1);
      if (
        !lastMark ||
        Math.hypot((mark[0] - lastMark[0]) * w, (mark[1] - lastMark[1]) * h) >
          0.04 ||
        Math.hypot((mark[2] - lastMark[2]) * w, (mark[3] - lastMark[3]) * h) >
          0.04
      )
        tracks.push(mark);
      if (tracks.length > 900) tracks.shift();

      ctx.save();
      ctx.scale(unit, unit);
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 0.05;
      ctx.lineCap = "butt";
      for (const offset of [0, 2] as const) {
        for (let i = 1; i < tracks.length; i++) {
          ctx.globalAlpha = 0.75 * (i / tracks.length);
          ctx.beginPath();
          ctx.moveTo(tracks[i - 1][offset] * w, tracks[i - 1][offset + 1] * h);
          ctx.lineTo(tracks[i][offset] * w, tracks[i][offset + 1] * h);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      ctx.lineWidth = 0.028;
      for (const table of tables) {
        ctx.fillStyle = palette.prop;
        ctx.strokeStyle = palette.ink;
        ctx.beginPath();
        ctx.arc(table.x, table.y, table.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(table.x, table.y, table.r * 0.88, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // The chair from above, facing +x.
      ctx.translate(nx, ny);
      ctx.rotate(chair.angle);
      const box = (
        x: number,
        y: number,
        bw: number,
        bh: number,
        r: number,
        fill: string,
      ) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, r);
        ctx.fill();
        ctx.stroke();
      };
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 0.032;
      // Footplates, seat, backrest, push handles and front casters.
      box(0.44, -0.25, 0.2, 0.19, 0.04, "#fdfdfb");
      box(0.44, 0.06, 0.2, 0.19, 0.04, "#fdfdfb");
      box(-0.3, -0.33, 0.7, 0.66, 0.1, palette.second);
      box(-0.42, -0.36, 0.14, 0.72, 0.06, palette.deep);
      box(-0.57, -0.34, 0.17, 0.07, 0.03, palette.ink);
      box(-0.57, 0.27, 0.17, 0.07, 0.03, palette.ink);
      box(0.3, -0.42, 0.14, 0.07, 0.03, palette.ink);
      box(0.3, 0.35, 0.14, 0.07, 0.03, palette.ink);
      // The two big wheels, with marks that roll as the chair moves.
      for (const y of [-0.55, 0.45]) {
        box(-0.4, y, 0.56, 0.1, 0.05, palette.ink);
        ctx.strokeStyle = palette.paper;
        ctx.globalAlpha = 0.7;
        for (let i = 0; i < 4; i++) {
          const x = -0.36 + ((((i * 0.12 + chair.roll) % 0.48) + 0.48) % 0.48);
          ctx.beginPath();
          ctx.moveTo(x, y + 0.03);
          ctx.lineTo(x, y + 0.07);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = palette.ink;
      }
      ctx.restore();
      if (still) return gestureRef.current !== "stop" && driven.current;
      return (
        touring ||
        gestureRef.current !== "stop" ||
        Math.abs(chair.left) + Math.abs(chair.right) > 0.01
      );
    }

    stage.current = createStage(canvas, draw, () => {
      if (
        !driven.current &&
        document.documentElement.dataset.motion !== "reduce"
      )
        touring = true;
    });
    return () => stage.current?.destroy();
  }, []);

  function steer(event: PointerEvent<HTMLDivElement>) {
    driven.current = true;
    const box = event.currentTarget.getBoundingClientRect();
    let x = ((event.clientX - box.left) / box.width) * 2 - 1;
    let y = ((event.clientY - box.top) / box.height) * 2 - 1;
    const size = Math.max(1, Math.hypot(x, y));
    x /= size;
    y /= size;
    command(classify(x, y), [x, y]);
  }
  function letGo(event: PointerEvent<HTMLDivElement>) {
    if (pointer.drop(event)) command("stop");
  }
  /** Steers by the arrow key pressed last that is still down. */
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const next = keys[event.key];
    if (!next) return;
    event.preventDefault();
    driven.current = true;
    setSpoken(true);
    const down = held.current.filter((key) => key !== event.key);
    if (event.type === "keydown" && next !== "stop") down.push(event.key);
    held.current = next === "stop" ? [] : down;
    command(keys[held.current.at(-1) ?? " "]);
  }
  function onBlur() {
    held.current = [];
    if (driven.current) command("stop");
  }

  const now = gestures[gesture];
  const result = blocked ? "Blocked" : now.result;
  return (
    <figure>
      <div className={`scene needs-script ${styles.drive}`}>
        <canvas ref={canvasRef} className={styles.floor} aria-hidden="true" />
        <div className={styles.glove}>
          <div
            className={styles.pad}
            role="application"
            tabIndex={0}
            aria-label="Gesture pad. Use the arrow keys to tilt the hand and drive the wheelchair."
            style={{ "--x": tilt[0], "--y": tilt[1] } as CSSProperties}
            onPointerDown={(event) => {
              if (!pointer.take(event)) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              steer(event);
            }}
            onPointerMove={(event) => pointer.has(event) && steer(event)}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onLostPointerCapture={letGo}
            onKeyDown={onKey}
            onKeyUp={onKey}
            onBlur={onBlur}
          >
            <svg
              viewBox="0 0 200 220"
              className={styles.hand}
              aria-hidden="true"
            >
              <g id="hand-outline" fill="#fdfdfb">
                <rect
                  x="55"
                  y="34"
                  width="22"
                  height="100"
                  rx="11"
                  transform="rotate(-9 65 126)"
                />
                <rect
                  x="79"
                  y="16"
                  width="23"
                  height="116"
                  rx="11.5"
                  transform="rotate(-2 91 126)"
                />
                <rect
                  x="105"
                  y="20"
                  width="22"
                  height="112"
                  rx="11"
                  transform="rotate(5 116 126)"
                />
                <rect
                  x="128"
                  y="42"
                  width="20"
                  height="92"
                  rx="10"
                  transform="rotate(14 138 126)"
                />
                <rect
                  x="44"
                  y="92"
                  width="24"
                  height="92"
                  rx="12"
                  transform="rotate(-46 64 178)"
                />
                <path d="M56 124c0-12 8-18 20-18h50c14 0 21 7 20 20l-6 50c-1 9-5 16-12 22v8H78v-8c-8-5-13-12-15-19z" />
                {/* The web between thumb and palm, so the two join in a curve. */}
                <path d="M33 148Q54 158 61 130L66 180Z" />
              </g>
              {/* Filled again without the outline, so the shapes read as one hand. */}
              <use href="#hand-outline" className={styles.skin} />
              <g className={styles.crease}>
                <path
                  d="M60 64q6 3 12 0M60 92q6 3 12 0"
                  transform="rotate(-9 65 126)"
                />
                <path
                  d="M84 50q7 3 13 0M84 82q7 3 13 0"
                  transform="rotate(-2 91 126)"
                />
                <path
                  d="M110 54q6 3 12 0M110 84q6 3 12 0"
                  transform="rotate(5 116 126)"
                />
                <path
                  d="M133 70q5 3 10 0M133 94q5 3 10 0"
                  transform="rotate(14 138 126)"
                />
                <path d="M50 124q6 3 12 0" transform="rotate(-46 64 178)" />
              </g>
              <path className={styles.strap} d="M60.5 140h81.5l-2.5 19H63z" />
              <path className={styles.seam} d="M60.5 140h81.5M63 159h76.5" />
              <path className={styles.wire} d="M102 164c0 13-6 17-6 36" />
              <rect
                className={styles.cuff}
                x="71"
                y="199"
                width="64"
                height="19"
                rx="7"
              />
              <path className={styles.stitch} d="M80 206h46" />
              <rect
                className={styles.sensor}
                x="82"
                y="132"
                width="40"
                height="34"
                rx="6"
              />
              <rect
                className={styles.chip}
                x="94"
                y="142"
                width="16"
                height="16"
                rx="2.5"
              />
              <path
                className={styles.pins}
                d="M90 146h4M90 150h4M90 154h4M110 146h4M110 150h4M110 154h4"
              />
              <path
                className={styles.pads}
                d="M87 136.5v.01M117 136.5v.01M87 161.5v.01M117 161.5v.01"
              />
              <circle className={styles.led} cx="102" cy="137" r="2" />
            </svg>
          </div>
          <div className={styles.reading}>
            <p>
              <strong>{now.label}</strong>
              <br />
              {result}
            </p>
            <p className="sr-only" aria-live="polite">
              {spoken && result}
            </p>
            <dl>
              {(["left", "right"] as const).map((side) => (
                <div key={side}>
                  <dt>{side === "left" ? "Left motor" : "Right motor"}</dt>
                  <dd style={{ "--power": now[side] } as CSSProperties}>
                    <i />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <p className="note needs-script">
          Drag across the hand to tilt it, or use the arrow keys, and steer
          round the two tables. An illustration of the path from gesture to
          motor, made for this page.
        </p>
        <p className="note without-script">
          This demo runs in the browser and needs JavaScript.
        </p>
      </figcaption>
    </figure>
  );
}
