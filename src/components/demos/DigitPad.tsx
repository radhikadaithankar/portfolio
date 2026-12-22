"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { loadNets, predict, toMnist, type DigitNet } from "@/lib/digit-nets";
import { onePointer } from "@/lib/one-pointer";
import { createStage, type Stage } from "@/lib/stage";
import styles from "./demos.module.css";

type Point = [number, number];
const grid = 112;
/** A handwritten 3 for the first look, so the networks have something to read. */
const sample: Point[] = Array.from({ length: 61 }, (_, i): Point => {
  const t = i / 60;
  const lower = t > 0.46;
  const k = lower ? (t - 0.46) / 0.54 : t / 0.46;
  const a = lower
    ? -Math.PI * 0.42 + k * Math.PI * 1.25
    : -Math.PI * 0.86 + k * Math.PI * 1.28;
  // Sized to stay clear of the Clear button and the hint.
  return lower
    ? [0.47 + Math.cos(a) * 0.16, 0.56 + Math.sin(a) * 0.155]
    : [0.48 + Math.cos(a) * 0.13, 0.285 + Math.sin(a) * 0.125];
});
const titles = {
  residual: "With skip connections, like ResNet",
  sequential: "Layer after layer, like VGG",
} as Record<string, string>;
const colors = ["var(--accent)", "var(--second)"];

/** Draw a digit and two small networks read it as you go. */
export function DigitPad() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const strokes = useRef<Point[][]>([]);
  const nets = useRef<DigitNet[]>([]);
  const drawing = useRef(false);
  const untouched = useRef(true);
  const [results, setResults] = useState<number[][] | null>(null);
  const [failed, setFailed] = useState(false);
  /** On touch screens a tap switches drawing on, so a swipe still scrolls the page. */
  const [armed, setArmed] = useState(false);
  const [pointer] = useState(onePointer);

  function read() {
    const scratch = document.createElement("canvas");
    scratch.width = scratch.height = grid;
    const ctx = scratch.getContext("2d", { willReadFrequently: true })!;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = grid * 0.085;
    for (const stroke of strokes.current) {
      ctx.beginPath();
      stroke.forEach(([x, y], i) =>
        ctx[i ? "lineTo" : "moveTo"](x * grid, y * grid),
      );
      if (stroke.length === 1)
        ctx.lineTo(stroke[0][0] * grid + 0.1, stroke[0][1] * grid);
      ctx.stroke();
    }
    const { data } = ctx.getImageData(0, 0, grid, grid);
    const ink = new Float32Array(grid * grid);
    for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4 + 3] / 255;
    const image = toMnist(ink, grid);
    setResults(
      image && nets.current.length
        ? nets.current.map((net) => predict(net, image))
        : null,
    );
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let alive = true;
    stage.current = createStage(
      canvas,
      ({ ctx, width, height, palette }) => {
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = width * 0.075;
        for (const stroke of strokes.current) {
          ctx.beginPath();
          stroke.forEach(([x, y], i) =>
            ctx[i ? "lineTo" : "moveTo"](x * width, y * height),
          );
          if (stroke.length === 1)
            ctx.lineTo(stroke[0][0] * width + 0.1, stroke[0][1] * height);
          ctx.stroke();
        }
        return false;
      },
      () => {
        loadNets()
          .then((loaded) => {
            if (!alive) return;
            nets.current = loaded;
            if (untouched.current) strokes.current = [sample];
            stage.current?.wake();
            read();
          })
          .catch(() => alive && setFailed(true));
      },
    );
    // Scrolling away switches drawing off again.
    const leave = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setArmed(false);
    });
    leave.observe(canvas);
    return () => {
      alive = false;
      leave.disconnect();
      stage.current?.destroy();
    };
  }, []);

  function locate(event: PointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect();
    return [
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    ];
  }
  function finish() {
    if (!drawing.current) return;
    drawing.current = false;
    read();
  }
  function clear() {
    untouched.current = false;
    strokes.current = [];
    setResults(null);
    stage.current?.wake();
  }

  return (
    <figure>
      <div className={`scene needs-script ${styles.split}`}>
        <div className={styles.board}>
          <canvas
            ref={canvasRef}
            className={styles.slate}
            role="img"
            aria-label="Drawing area for a digit from 0 to 9."
            data-armed={armed || undefined}
            onClick={() => setArmed(true)}
            onPointerDown={(event) => {
              if (event.pointerType === "touch" && !armed) return;
              if (!pointer.take(event)) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              if (untouched.current) clear();
              drawing.current = true;
              strokes.current.push([locate(event)]);
              stage.current?.wake();
            }}
            onPointerMove={(event) => {
              if (!drawing.current || !pointer.has(event)) return;
              strokes.current.at(-1)!.push(locate(event));
              stage.current?.wake();
              read();
            }}
            onPointerUp={(event) => pointer.drop(event) && finish()}
            onPointerCancel={(event) => pointer.drop(event) && finish()}
          />
          <button type="button" className="control" onClick={clear}>
            Clear
          </button>
          {!armed && <span className={styles.hint}>Tap to draw</span>}
        </div>
        <div className={styles.guesses}>
          {["residual", "sequential"].map((name, index) => {
            const scores = results?.[index];
            const best = scores ? scores.indexOf(Math.max(...scores)) : null;
            return (
              <div
                key={name}
                className={styles.guess}
                style={{ "--own": colors[index] } as CSSProperties}
              >
                <span>{titles[name]}</span>
                <strong>
                  <span className="sr-only">
                    {best === null ? "No guess yet" : "Guess: "}
                  </span>
                  <span aria-hidden={best === null}>{best ?? "–"}</span>
                </strong>
                <ol className={styles.bars} aria-hidden="true">
                  {Array.from({ length: 10 }, (_, digit) => (
                    <li
                      key={digit}
                      data-best={digit === best || undefined}
                      style={{ "--p": scores?.[digit] ?? 0 } as CSSProperties}
                    >
                      <i />
                      {digit}
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className={styles.caption}>
        <p className="note needs-script">
          {failed
            ? "The networks could not load. The project page explains the comparison."
            : "Draw a digit. These two tiny networks were trained for this page and run in your browser. They are not the ResNet18 and VGG13 from the project."}
        </p>
        <p className="note without-script">
          This demo runs in the browser and needs JavaScript.
        </p>
      </figcaption>
    </figure>
  );
}
