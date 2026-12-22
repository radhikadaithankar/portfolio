"use client";

import { useEffect, useRef, useState } from "react";
import { createStage, type Stage } from "@/lib/stage";
import { schoolPeople } from "@/data/projects";
import styles from "./SchoolCloth.module.css";

type Thread = {
  group: number;
  x: number;
  row: number;
  shade: number;
  bend: number;
  speed: number;
};

const total = schoolPeople.reduce((sum, group) => sum + group.count, 0);

/** Every person at the school as one thread. Groups can be picked out. */
export function SchoolCloth() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const pickedRef = useRef<number | null>(null);
  const stageRef = useRef<Stage | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const threads: Thread[] = [];
    schoolPeople.forEach((group, index) => {
      for (let i = 0; i < group.count; i++)
        threads.push({
          group: index,
          x: 0,
          row: 0,
          shade:
            0.72 +
            0.28 *
              Math.abs((Math.sin(threads.length * 12.9898) * 43758.5453) % 1),
          bend: 0,
          speed: 0,
        });
    });
    let woven = 0;
    let started = false;
    const fades = schoolPeople.map(() => 1);
    let pointer: { x: number; y: number; vx: number } | null = null;

    const stage = createStage(
      canvas,
      ({ ctx, width, height, dt, palette, still }) => {
        const rows = Math.max(1, Math.ceil((total * 1.9) / width));
        const perRow = Math.ceil(total / rows);
        const gap = width / perRow;
        const rowGap = 10;
        const rowHeight = (height - rowGap * (rows - 1)) / rows;
        const colors = [palette.zari, palette.second, palette.accent];
        if (still) woven = 1;
        else if (started) woven = Math.min(1, woven + dt / 1.9);
        let busy = started && woven < 1;

        fades.forEach((value, index) => {
          const goal =
            pickedRef.current === null || pickedRef.current === index
              ? 1
              : 0.13;
          const next = still
            ? goal
            : value + (goal - value) * Math.min(1, dt * 9);
          fades[index] = Math.abs(next - goal) < 0.005 ? goal : next;
          if (fades[index] !== goal) busy = true;
        });

        ctx.lineWidth = Math.max(0.9, gap * 0.62);
        threads.forEach((thread, index) => {
          const row = Math.floor(index / perRow);
          const x = (index % perRow) * gap + gap / 2;
          const top = row * (rowHeight + rowGap);
          if (
            pointer &&
            !still &&
            pointer.y >= top &&
            pointer.y <= top + rowHeight
          ) {
            const d = x - pointer.x;
            const near = Math.exp(-(d * d) / 700);
            thread.speed += Math.max(-90, Math.min(90, pointer.vx)) * near * 5;
          }
          if (thread.bend || thread.speed) {
            thread.speed += (-thread.bend * 420 - thread.speed * 7) * dt;
            thread.bend = Math.max(
              -26,
              Math.min(26, thread.bend + thread.speed * dt),
            );
            if (Math.abs(thread.bend) < 0.05 && Math.abs(thread.speed) < 2)
              thread.bend = thread.speed = 0;
            else busy = true;
          }
          // Threads are laid from left to right, alternately from each side.
          const own = Math.max(0, Math.min(1, woven * 1.7 - (0.7 * x) / width));
          const drawn = 1 - (1 - own) ** 3;
          if (!drawn) return;
          const down = index % 2 === 0;
          const from = down ? top : top + rowHeight;
          const to = down
            ? top + rowHeight * drawn
            : top + rowHeight * (1 - drawn);
          const bendY = pointer
            ? Math.max(top, Math.min(top + rowHeight, pointer.y))
            : top + rowHeight / 2;
          ctx.globalAlpha = fades[thread.group] * thread.shade;
          ctx.strokeStyle = colors[thread.group];
          ctx.beginPath();
          ctx.moveTo(x, from);
          ctx.quadraticCurveTo(
            x + thread.bend * 2,
            thread.bend ? bendY : (from + to) / 2,
            x,
            to,
          );
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
        if (pointer) pointer.vx = 0;
        return busy;
      },
      () => {
        started = true;
      },
    );
    stageRef.current = stage;

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      pointer = {
        x,
        y: event.clientY - box.top,
        vx: (pointer?.vx ?? 0) + (pointer ? x - pointer.x : 0),
      };
      stage.wake();
    };
    const leave = () => {
      pointer = null;
    };
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    return () => {
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      stage.destroy();
    };
  }, []);

  function pick(index: number | null) {
    pickedRef.current = index;
    setPicked(index);
    stageRef.current?.wake();
  }

  return (
    <figure className={styles.figure}>
      <canvas ref={canvasRef} className={styles.cloth} aria-hidden="true" />
      <figcaption>
        <ul className={styles.groups}>
          {schoolPeople.map((group, index) => (
            <li key={group.label}>
              <button
                type="button"
                aria-pressed={picked === index}
                onClick={(event) => {
                  // A mouse already picks by hovering.
                  if (
                    (event.nativeEvent as PointerEvent).pointerType !== "mouse"
                  )
                    pick(picked === index ? null : index);
                }}
                onPointerEnter={(event) =>
                  event.pointerType === "mouse" && pick(index)
                }
                onPointerLeave={(event) =>
                  event.pointerType === "mouse" && pick(null)
                }
              >
                <strong>{group.count}</strong> {group.label}
              </button>
            </li>
          ))}
        </ul>
        <p className="note">
          One thread for every person at the school. Run a finger or pointer
          along them.
        </p>
      </figcaption>
    </figure>
  );
}
