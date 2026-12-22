import { fragmentSource, vertexSource } from "./shader";

/** Cloth slope caused by the pointer, simulated on a coarse grid. */
class Press {
  readonly cols: number;
  readonly rows: number;
  readonly slope: Float32Array;
  private height: Float32Array;
  private speed: Float32Array;
  private energy = 0;

  constructor(width: number, height: number) {
    const cell = Math.max(12, Math.sqrt((width * height) / 7000));
    this.cols = Math.max(8, Math.round(width / cell)) + 2;
    this.rows = Math.max(8, Math.round(height / cell)) + 2;
    this.height = new Float32Array(this.cols * this.rows);
    this.speed = new Float32Array(this.cols * this.rows);
    this.slope = new Float32Array(this.cols * this.rows * 2);
  }

  /** Push the cloth at (u, v), both 0 to 1. */
  push(u: number, v: number, force: number, radius = 2.6) {
    const cx = u * (this.cols - 1);
    const cy = v * (this.rows - 1);
    const reach = Math.ceil(radius * 2.4);
    for (
      let y = Math.max(1, Math.floor(cy) - reach);
      y < Math.min(this.rows - 1, cy + reach);
      y++
    )
      for (
        let x = Math.max(1, Math.floor(cx) - reach);
        x < Math.min(this.cols - 1, cx + reach);
        x++
      ) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (radius * radius);
        this.speed[y * this.cols + x] -= force * Math.exp(-d);
      }
    this.energy = 1;
  }

  get moving() {
    return this.energy > 0.002;
  }

  step() {
    if (!this.moving) return false;
    const { cols, rows, height, speed, slope } = this;
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        const around =
          (height[i - 1] +
            height[i + 1] +
            height[i - cols] +
            height[i + cols]) /
          4;
        speed[i] =
          (speed[i] + (around - height[i]) * 0.42 - height[i] * 0.012) * 0.945;
      }
    let most = 0;
    for (let i = 0; i < height.length; i++) {
      height[i] += speed[i];
      most = Math.max(most, Math.abs(height[i]), Math.abs(speed[i]) * 4);
    }
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        slope[i * 2] = (height[i + 1] - height[i - 1]) / 2;
        slope[i * 2 + 1] = (height[i + cols] - height[i - cols]) / 2;
      }
    this.energy = most;
    return true;
  }
}

export type LoomOptions = {
  canvas: HTMLCanvasElement;
  /** Elements whose text is woven into the cloth, at their laid-out position. */
  words: () => HTMLElement[];
  border: number;
  colors: () => { warp: string; weft: string };
  still: () => boolean;
};

export type Loom = {
  resize(): void;
  /** Redraw after a colour or motion change. */
  refresh(): void;
  setVisible(visible: boolean): void;
  pointer(x: number, y: number, pressed?: boolean): void;
  destroy(): void;
};

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  // Mixed in roughly linear light so the two threads blend like dye.
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 1.25) as [
    number,
    number,
    number,
  ];
}

/** Draws each word where the browser laid it out, so the cloth matches the page. */
function drawWords(
  canvas: HTMLCanvasElement,
  host: DOMRect,
  elements: HTMLElement[],
  scale: number,
) {
  const width = Math.max(1, Math.round(host.width * scale));
  const height = Math.max(1, Math.round(host.height * scale));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: false })!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.scale(scale, scale);
  const range = document.createRange();
  for (const element of elements) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const style = getComputedStyle(node.parentElement!);
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ("letterSpacing" in ctx)
        ctx.letterSpacing =
          style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
      for (const match of (node.nodeValue ?? "").matchAll(/\S+/g)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const box = range.getBoundingClientRect();
        const metrics = ctx.measureText(match[0]);
        const content =
          metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
        const baseline =
          box.top -
          host.top +
          (box.height - content) / 2 +
          metrics.fontBoundingBoxAscent;
        ctx.fillText(match[0], box.left - host.left, baseline);
      }
    }
  }
}

/** Returns null when the browser cannot draw the cloth. */
export function createLoom(options: LoomOptions): Loom | null {
  const { canvas } = options;
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: uniform("size"),
    dpr: uniform("dpr"),
    pitch: uniform("pitch"),
    time: uniform("time"),
    light: uniform("light"),
    warp: uniform("warp"),
    weft: uniform("weft"),
    border: uniform("border"),
  };
  const makeTexture = (unit: number, name: string) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.uniform1i(uniform(name), unit);
  };
  makeTexture(0, "press");
  makeTexture(1, "words");

  const wordCanvas = document.createElement("canvas");
  let width = 1;
  let height = 1;
  let quality = Math.min(2, window.devicePixelRatio || 1);
  let press = new Press(1, 1);
  let visible = false;
  let frame = 0;
  let last = 0;
  let clock = 18;
  let slow = 0;
  let skip = false;
  const target = { x: 0, y: 0 };
  const lamp = { x: 0, y: 0 };
  let cursor: { x: number; y: number } | null = null;
  let steered = false;

  function sizeCanvas() {
    canvas.width = Math.round(width * quality);
    canvas.height = Math.round(height * quality);
    gl!.viewport(0, 0, canvas.width, canvas.height);
  }

  function uploadPress(first = false) {
    gl!.activeTexture(gl!.TEXTURE0);
    if (first)
      gl!.texImage2D(
        gl!.TEXTURE_2D,
        0,
        gl!.RG16F,
        press.cols,
        press.rows,
        0,
        gl!.RG,
        gl!.FLOAT,
        press.slope,
      );
    else
      gl!.texSubImage2D(
        gl!.TEXTURE_2D,
        0,
        0,
        0,
        press.cols,
        press.rows,
        gl!.RG,
        gl!.FLOAT,
        press.slope,
      );
  }

  function paint() {
    const { warp, weft } = options.colors();
    gl!.uniform2f(at.size, width, height);
    gl!.uniform1f(at.dpr, quality);
    gl!.uniform1f(at.pitch, Math.max(3, Math.round(quality * 1.9)));
    gl!.uniform1f(at.time, clock);
    gl!.uniform2f(at.light, lamp.x, lamp.y);
    gl!.uniform3f(at.warp, ...rgb(warp));
    gl!.uniform3f(at.weft, ...rgb(weft));
    gl!.uniform1f(at.border, options.border);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    frame = 0;
    if (!visible || options.still()) return;
    frame = requestAnimationFrame(loop);
    // Untouched cloth moves slowly enough to draw every other frame.
    skip = !skip;
    if (!press.moving && skip) return;
    const gap = last ? now - last : 16;
    last = now;
    const dt = Math.min(0.05, gap / 1000);
    clock += dt;
    if (!steered) {
      target.x = width * (0.5 + 0.34 * Math.sin(clock * 0.21));
      target.y = height * (0.3 + 0.16 * Math.cos(clock * 0.17));
    }
    const ease = 1 - Math.exp(-dt * 3.2);
    lamp.x += (target.x - lamp.x) * ease;
    lamp.y += (target.y - lamp.y) * ease;
    if (press.step()) uploadPress();
    paint();
    // Give up some sharpness before giving up smoothness.
    slow = gap > 42 ? slow + 1 : Math.max(0, slow - 0.25);
    if (slow > 24 && quality > 1) {
      quality = Math.max(1, quality - 0.5);
      slow = 0;
      sizeCanvas();
    }
  }

  function start() {
    if (options.still()) paint();
    else if (visible && !frame) {
      last = 0;
      frame = requestAnimationFrame(loop);
    }
  }

  const loom: Loom = {
    resize() {
      const host = canvas.getBoundingClientRect();
      if (!host.width || !host.height) return;
      const changed = host.width !== width || host.height !== height;
      width = host.width;
      height = host.height;
      sizeCanvas();
      drawWords(
        wordCanvas,
        host,
        options.words(),
        Math.min(2, window.devicePixelRatio || 1),
      );
      gl.activeTexture(gl.TEXTURE1);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        gl.RED,
        gl.UNSIGNED_BYTE,
        wordCanvas,
      );
      if (changed) {
        press = new Press(width, height);
        uploadPress(true);
        if (!steered) {
          target.x = lamp.x = width * 0.62;
          target.y = lamp.y = height * 0.26;
        }
      }
      paint();
      start();
    },
    refresh() {
      paint();
      start();
    },
    setVisible(next) {
      visible = next;
      cursor = null;
      if (visible) start();
    },
    pointer(x, y, pressed = false) {
      if (options.still()) return;
      steered = true;
      target.x = x;
      target.y = y;
      const travel = cursor ? Math.hypot(x - cursor.x, y - cursor.y) : 0;
      cursor = { x, y };
      const force = pressed ? 1.5 : Math.min(0.34, travel * 0.011);
      if (force > 0.004)
        press.push(x / width, y / height, force, pressed ? 3.4 : 2.6);
    },
    destroy() {
      cancelAnimationFrame(frame);
      visible = false;
    },
  };
  return loom;
}
