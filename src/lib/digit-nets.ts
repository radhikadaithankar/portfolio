type TensorInfo = { offset: number; length: number; scale: number };
type Manifest = {
  width: number;
  depth: number;
  nets: {
    name: string;
    skip: boolean;
    accuracy: number;
    tensors: TensorInfo[];
  }[];
};
type Layer = { weights: Float32Array; bias: Float32Array; inputs: number };
export type DigitNet = { name: string; skip: boolean; layers: Layer[] };

/** Weights are int8 with one scale per tensor. See scripts/train/digits.py. */
export function readNets(manifest: Manifest, buffer: ArrayBuffer): DigitNet[] {
  const tensor = ({ offset, length, scale }: TensorInfo) =>
    Float32Array.from(new Int8Array(buffer, offset, length), (v) => v * scale);
  return manifest.nets.map(({ name, skip, tensors }) => ({
    name,
    skip,
    layers: Array.from({ length: tensors.length / 2 }, (_, i) => {
      const weights = tensor(tensors[i * 2]);
      const bias = tensor(tensors[i * 2 + 1]);
      return { weights, bias, inputs: weights.length / bias.length };
    }),
  }));
}

export async function loadNets(): Promise<DigitNet[]> {
  const [manifest, buffer] = await Promise.all([
    fetch("/models/digits.json").then((r) => r.json() as Promise<Manifest>),
    fetch("/models/digits.bin").then((r) => r.arrayBuffer()),
  ]);
  return readNets(manifest, buffer);
}

function apply({ weights, bias, inputs }: Layer, x: Float32Array) {
  const out = new Float32Array(bias.length);
  for (let o = 0; o < out.length; o++) {
    let sum = bias[o];
    const row = o * inputs;
    for (let i = 0; i < inputs; i++) sum += weights[row + i] * x[i];
    out[o] = sum;
  }
  return out;
}

/** Ten probabilities for a 28 x 28 image with values from 0 to 1. */
export function predict(net: DigitNet, image: Float32Array): number[] {
  let x = image;
  net.layers.forEach((layer, index) => {
    const y = apply(layer, x);
    if (index < net.layers.length - 1)
      for (let i = 0; i < y.length; i++) {
        y[i] = Math.max(0, y[i]);
        // The skip connection: carry the input past the layer.
        if (net.skip && index > 0) y[i] += x[i];
      }
    x = y;
  });
  const top = Math.max(...x);
  const powers = Array.from(x, (v) => Math.exp(v - top));
  const sum = powers.reduce((a, b) => a + b, 0);
  return powers.map((v) => v / sum);
}

/**
 * Prepares a drawing the way MNIST was made: the ink is scaled to fit a
 * 20 x 20 box, then centred by its centre of mass in 28 x 28.
 */
export function toMnist(ink: Float32Array, size: number): Float32Array | null {
  let [left, top, right, bottom] = [size, size, -1, -1];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (ink[y * size + x] > 0.1) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  if (right < 0) return null;
  const span = Math.max(right - left, bottom - top) + 1;
  const cell = span / 20;
  const small = new Float32Array(784);
  let [mass, mx, my] = [0, 0, 0];
  const sample = (cx: number, cy: number) => {
    let sum = 0;
    let count = 0;
    for (let y = Math.floor(cy); y < cy + cell; y++)
      for (let x = Math.floor(cx); x < cx + cell; x++) {
        if (x >= 0 && y >= 0 && x < size && y < size) sum += ink[y * size + x];
        count++;
      }
    return sum / count;
  };
  const box = new Float32Array(400);
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      const v = sample(
        left + x * cell - (span - (right - left + 1)) / 2,
        top + y * cell - (span - (bottom - top + 1)) / 2,
      );
      box[y * 20 + x] = v;
      mass += v;
      mx += v * x;
      my += v * y;
    }
  const dx = Math.round(13.5 - mx / mass);
  const dy = Math.round(13.5 - my / mass);
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      const [tx, ty] = [x + dx, y + dy];
      if (tx >= 0 && ty >= 0 && tx < 28 && ty < 28)
        small[ty * 28 + tx] = box[y * 20 + x];
    }
  return small;
}
