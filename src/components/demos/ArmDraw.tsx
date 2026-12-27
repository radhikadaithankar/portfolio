"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { onePointer } from "@/lib/one-pointer";
import { onScroll } from "@/lib/reading";
import { createStage, type Scene, type Stage } from "@/lib/stage";
import styles from "./demos.module.css";

type Point = [number, number];
type Vec = [number, number, number];

/** Table space: x to the right, y away from you, z up. The base sits at the back. */
const base: Vec = [0, 1.28, 0];
const shoulderHeight = 0.52;
const upper = 1.18;
const fore = 1.2;
const pen = 0.42;
const reach = { x: 1.72, near: -0.78, far: 0.78 };
/** Where the pen waits between drawings. */
const rest: Vec = [0.75, 0.35, 0.34];

/** The arm is white with steel joints in both themes. */
const white = "#ffffff";
const steel = "#21343a";

const camera = { eye: [0, -3.1, 4.1] as Vec, at: [0, 0.3, 0.2] as Vec };

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec): Vec => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
const forward = unit(sub(camera.at, camera.eye));
const right = unit(cross(forward, [0, 0, 1]));
const up = cross(right, forward);

/** Camera scale for a canvas, so the whole table fits. */
const lens = (width: number, height: number) =>
  Math.min(width * 1.2, height * 1.8);

function project(
  p: Vec,
  width: number,
  height: number,
): [number, number, number] {
  const d = sub(p, camera.eye);
  const depth = dot(d, forward);
  const f = lens(width, height) / depth;
  return [width / 2 + dot(d, right) * f, height * 0.61 - dot(d, up) * f, f];
}

/** Where a point on the canvas lands on the table. */
function toTable(x: number, y: number, width: number, height: number): Point {
  const f = lens(width, height);
  const a = (x - width / 2) / f;
  const b = (height * 0.61 - y) / f;
  const ray: Vec = [
    forward[0] + right[0] * a + up[0] * b,
    forward[1] + right[1] * a + up[1] * b,
    forward[2] + right[2] * a + up[2] * b,
  ];
  const t = -camera.eye[2] / Math.min(-0.05, ray[2]);
  return [
    Math.max(-reach.x, Math.min(reach.x, camera.eye[0] + ray[0] * t)),
    Math.max(reach.near, Math.min(reach.far, camera.eye[1] + ray[1] * t)),
  ];
}

/** Joint positions that put the pen tip at `tip`: turn the base, then solve the elbow. */
function solve(tip: Vec): Vec[] {
  const wrist: Vec = [tip[0], tip[1], tip[2] + pen];
  const shoulder: Vec = [base[0], base[1], shoulderHeight];
  const flat = Math.hypot(wrist[0] - base[0], wrist[1] - base[1]) || 0.001;
  const rise = wrist[2] - shoulderHeight;
  const far = Math.min(upper + fore - 0.001, Math.hypot(flat, rise));
  const lift =
    Math.atan2(rise, flat) +
    Math.acos((upper * upper + far * far - fore * fore) / (2 * upper * far));
  const dirX = (wrist[0] - base[0]) / flat;
  const dirY = (wrist[1] - base[1]) / flat;
  const elbow: Vec = [
    shoulder[0] + dirX * Math.cos(lift) * upper,
    shoulder[1] + dirY * Math.cos(lift) * upper,
    shoulderHeight + Math.sin(lift) * upper,
  ];
  return [base, shoulder, elbow, wrist, tip];
}

const shapes: { name: string; at: (t: number) => Point }[] = [
  {
    name: "Star",
    at: (t) => {
      const k = t * 5;
      const corner = (i: number): Point => {
        const a = Math.PI / 2 + (i * 4 * Math.PI) / 5;
        return [Math.cos(a) * 0.82, Math.sin(a) * 0.72 - 0.03];
      };
      const i = Math.min(4, Math.floor(k));
      const [a, b] = [corner(i), corner(i + 1)];
      return [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i)];
    },
  },
  {
    name: "Rose",
    at: (t) => {
      const a = t * Math.PI * 2;
      const r = 0.45 + 0.32 * Math.cos(a * 6);
      return [Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.95];
    },
  },
  {
    name: "Spiral",
    at: (t) => {
      const a = t * Math.PI * 9;
      return [Math.cos(a) * t * 1.05, Math.sin(a) * t * 0.72];
    },
  },
];

const trace = (shape: (typeof shapes)[number]): Point[] =>
  Array.from({ length: 361 }, (_, i) => shape.at(i / 360));

/**
 * Draw on the table and the arm follows with the pen. As a `backdrop` it is
 * scenery: only the canvas, drawing one shape after another. With `scrub` the
 * scroll moves the pen, both ways, until the visitor draws or picks a shape.
 * The `data-scrub` box around it is as tall as the drawing should last.
 */
export function ArmDraw({
  backdrop = false,
  scrub = false,
}: {
  backdrop?: boolean;
  scrub?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const strokes = useRef<Point[][]>([]);
  /** How far the pen has got: which stroke, and the distance along it. */
  const progress = useRef({ stroke: 0, point: 0 });
  const tip = useRef<Vec>([...rest]);
  const drawing = useRef(false);
  /** Where the scroll wants the drawing, and where it is. */
  const scroll = useRef({ on: false, goal: 0, at: 0 });
  const touchStart = useRef<Point | null>(null);
  const [pointer] = useState(onePointer);

  function set(next: Point[][]) {
    scroll.current.on = false;
    strokes.current = next;
    progress.current = { stroke: 0, point: 0 };
    stage.current?.wake();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let encore: ReturnType<typeof setTimeout> | undefined;
    let turn = 1;

    /** Moves the tip along the strokes. Returns true while there is work left. */
    function advance(dt: number, still: boolean) {
      const at = tip.current;
      const place = progress.current;
      let budget = still ? Infinity : dt * 2.5;
      let guard = 0;
      while (budget > 0 && guard++ < 20000) {
        const stroke = strokes.current[place.stroke];
        if (!stroke) break;
        const down = place.point > 0;
        const target = stroke[place.point];
        if (!target) {
          if (drawing.current && place.stroke === strokes.current.length - 1)
            return true;
          place.stroke++;
          place.point = 0;
          continue;
        }
        // Travel above the table until the start of a stroke, then lower the pen.
        const gap = Math.hypot(target[0] - at[0], target[1] - at[1]);
        const goalZ = down || gap < 0.012 ? 0 : 0.2;
        const dz = goalZ - at[2];
        if (!down && Math.abs(dz) > 0.004 && (gap < 0.012 || at[2] < 0.1)) {
          const step = Math.min(budget, Math.abs(dz));
          at[2] += Math.sign(dz) * step;
          budget -= step;
          continue;
        }
        if (gap < 0.012) {
          at[0] = target[0];
          at[1] = target[1];
          place.point++;
          continue;
        }
        const step = Math.min(budget, gap);
        at[0] += ((target[0] - at[0]) / gap) * step;
        at[1] += ((target[1] - at[1]) / gap) * step;
        at[2] += Math.max(-step, Math.min(step, dz));
        budget -= step;
      }
      if (strokes.current[place.stroke]) return true;
      // Finished: glide back to the rest pose, lifting off the paper on the way.
      const away = Math.hypot(
        rest[0] - at[0],
        rest[1] - at[1],
        rest[2] - at[2],
      );
      const stride = still ? away : Math.min(dt * 1.6, away);
      if (away < 0.004) return false;
      for (const axis of [0, 1, 2])
        at[axis] += ((rest[axis] - at[axis]) / away) * stride;
      return !still;
    }

    /** Puts the pen where the scroll says. The first and last parts of the way
        bring it from its rest and take it back. */
    function follow(dt: number) {
      const way = scroll.current;
      const gap = way.goal - way.at;
      way.at = Math.abs(gap) < 0.0006 ? way.goal : way.at + gap * dt * 9;
      const points = strokes.current[0];
      const along = (way.at - 0.07) / 0.86;
      const lift = Math.max(0, along < 0 ? -along * 12.3 : (along - 1) * 12.3);
      const mix = Math.min(1, lift);
      const done = Math.min(1, Math.max(0, along)) * (points.length - 1);
      const index = Math.min(points.length - 2, Math.floor(done));
      const [a, b] = [points[index], points[index + 1]];
      const on: Vec = [
        a[0] + (b[0] - a[0]) * (done - index),
        a[1] + (b[1] - a[1]) * (done - index),
        0,
      ];
      tip.current = [0, 1, 2].map(
        (axis) => on[axis] + (rest[axis] - on[axis]) * mix,
      ) as Vec;
      progress.current =
        along >= 1
          ? { stroke: 1, point: 0 }
          : { stroke: 0, point: along > 0 ? index + 1 : 0 };
      return way.at !== way.goal;
    }

    function draw({ ctx, width, height, dt, palette, still }: Scene) {
      const busy =
        scroll.current.on && !still ? follow(dt) : advance(dt, still);
      const at = (p: Vec) => project(p, width, height);
      const line = (points: Vec[]) => {
        ctx.beginPath();
        points.forEach((p, i) => {
          const [x, y] = at(p);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
      };
      ctx.lineCap = ctx.lineJoin = "round";

      // The table, ruled like squared paper.
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.14;
      for (let i = -9; i <= 9; i++) {
        line([
          [i * 0.2, -1.5, 0],
          [i * 0.2, 1.6, 0],
        ]);
        ctx.stroke();
      }
      for (let i = -7; i <= 8; i++) {
        line([
          [-1.8, i * 0.2, 0],
          [1.8, i * 0.2, 0],
        ]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // What was asked for, then what the pen has drawn so far.
      const { stroke, point } = progress.current;
      strokes.current.forEach((points, index) => {
        if (points.length < 2) return;
        const flat = points.map(([x, y]): Vec => [x, y, 0]);
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 6]);
        line(flat);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        if (index > stroke || (index === stroke && !point)) return;
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = Math.max(2.5, width * 0.0042);
        const done = index < stroke ? flat : flat.slice(0, point);
        if (index === stroke) done.push([tip.current[0], tip.current[1], 0]);
        line(done);
        ctx.stroke();
      });

      const joints = solve(tip.current);
      const size = at(joints[1])[2];

      ctx.strokeStyle = palette.shade;
      ctx.lineWidth = size * 0.13;
      line(joints.map(([x, y, z]): Vec => [x + z * 0.24, y + z * 0.1, 0]));
      ctx.stroke();
      ctx.globalAlpha = 1;

      const limb = (a: Vec, b: Vec, thick: number) => {
        for (const [color, extra] of [
          [steel, 2.4],
          [white, 0],
        ] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = thick * size + extra;
          line([a, b]);
          ctx.stroke();
        }
      };
      const joint = (p: Vec, radius: number) => {
        const [x, y] = at(p);
        ctx.fillStyle = steel;
        ctx.beginPath();
        ctx.arc(x, y, radius * size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.arc(x, y, radius * size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      };
      const [foot, shoulder, elbow, wrist, end] = joints;
      const [fx, fy, fs] = at(foot);
      ctx.fillStyle = steel;
      ctx.beginPath();
      ctx.ellipse(fx, fy, fs * 0.27, fs * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      limb(foot, shoulder, 0.24);
      limb(shoulder, elbow, 0.19);
      limb(elbow, wrist, 0.145);
      joint(shoulder, 0.125);
      joint(elbow, 0.11);
      const hand: Vec = [end[0], end[1], end[2] + pen * 0.52];
      limb(wrist, hand, 0.12);
      joint(wrist, 0.08);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = Math.max(2, size * 0.034);
      line([hand, end]);
      ctx.stroke();
      if (backdrop && !busy && !still && strokes.current.length && !encore)
        encore = setTimeout(() => {
          encore = undefined;
          set([trace(shapes[++turn % shapes.length])]);
        }, 1800);
      return busy;
    }

    stage.current = createStage(canvas, draw, () => {
      if (!strokes.current.length) set([trace(shapes[1])]);
    });
    const box = scrub && canvas.closest<HTMLElement>("[data-scrub]");
    const figure = canvas.closest("figure");
    let stopFollowing = () => {};
    if (box && figure) {
      const top = () => parseFloat(getComputedStyle(figure).top) || 0;
      const goal = () => {
        const room = box.offsetHeight - figure.offsetHeight;
        const start = innerHeight * 0.3;
        return room < 80
          ? null
          : Math.min(
              1,
              Math.max(
                0,
                (top() + start - box.getBoundingClientRect().top) /
                  (room + start),
              ),
            );
      };
      if (goal() !== null && !prefersReducedMotion()) {
        strokes.current = [trace(shapes[1])];
        scroll.current.on = true;
      }
      stopFollowing = onScroll(box, () => {
        const next = goal();
        if (next === null || next === scroll.current.goal) return;
        scroll.current.goal = next;
        if (scroll.current.on) stage.current?.wake();
      });
    }
    return () => {
      stopFollowing();
      clearTimeout(encore);
      stage.current?.destroy();
    };
  }, [backdrop, scrub]);

  if (backdrop) return <canvas ref={canvasRef} aria-hidden="true" />;

  function begin(event: PointerEvent<HTMLCanvasElement>, start: Point) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const finished = !strokes.current[progress.current.stroke];
    if (finished) set([[start]]);
    else {
      scroll.current.on = false;
      strokes.current.push([start]);
    }
    stage.current?.wake();
  }
  function end() {
    touchStart.current = null;
    drawing.current = false;
    stage.current?.wake();
  }
  function locate(event: PointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect();
    return toTable(
      event.clientX - box.left,
      event.clientY - box.top,
      box.width,
      box.height,
    );
  }

  return (
    <figure>
      <canvas
        ref={canvasRef}
        className={`scene needs-script ${styles.table}`}
        role="img"
        aria-label="A simplified robot arm at a table, drawing the chosen shape with a pen."
        onPointerDown={(event) => {
          if (!pointer.take(event)) return;
          // A touch may turn out to be a scroll, so its stroke starts on the
          // first move, which only arrives when the page did not scroll.
          if (event.pointerType === "touch") touchStart.current = locate(event);
          else begin(event, locate(event));
        }}
        onPointerMove={(event) => {
          if (!pointer.has(event)) return;
          if (touchStart.current) {
            begin(event, touchStart.current);
            touchStart.current = null;
          }
          if (!drawing.current) return;
          const stroke = strokes.current.at(-1)!;
          const next = locate(event);
          const last = stroke.at(-1)!;
          if (Math.hypot(next[0] - last[0], next[1] - last[1]) > 0.02)
            stroke.push(next);
          stage.current?.wake();
        }}
        onPointerUp={(event) => pointer.drop(event) && end()}
        onPointerCancel={(event) => pointer.drop(event) && end()}
      />
      <figcaption className={styles.caption}>
        <p className="note needs-script">
          Draw on the table and the arm follows, or give it a shape. A
          simplified arm, made for this page to show the idea.
        </p>
        <p className="note without-script">
          This demo runs in the browser and needs JavaScript.
        </p>
        <div className={`needs-script ${styles.controls}`}>
          {shapes.map((shape) => (
            <button
              key={shape.name}
              type="button"
              className="control"
              onClick={() => set([trace(shape)])}
            >
              {shape.name}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
