import type { ContourField } from '@adivrskic/pillow/contour';

const functions: Record<string, (...n: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs, sqrt: (n) => Math.sqrt(Math.max(0, n!)), exp: Math.exp, log: (n) => Math.log(Math.max(1e-9, n!)),
  min: Math.min, max: Math.max, floor: Math.floor, round: Math.round, hypot: Math.hypot, atan2: Math.atan2, sign: Math.sign, pow: Math.pow,
};

type Node = (x: number, y: number) => number;

/**
 * Turns a formula in x and y into a function, without ever running it as code: it's read character by
 * character and only numbers, the functions above and arithmetic are understood.
 */
export function parseFormula(text: string): ContourField {
  const tokens = text.match(/\d*\.?\d+(?:e-?\d+)?|[a-z]\w*|[-+*/^%(),]/gi) ?? [];
  if (tokens.join('') !== text.replace(/\s+/g, '')) throw new Error('Only numbers, x, y, r, pi, arithmetic and functions such as sin work here.');
  if (tokens.length > 300) throw new Error('That formula is too long.');
  let at = 0;
  let depth = 0;
  const peek = () => tokens[at];
  const take = (t?: string) => {
    if (t !== undefined && tokens[at] !== t) throw new Error(tokens[at] === undefined ? `Something is missing at the end. Expected “${t}”.` : `Expected “${t}” before “${tokens[at]}”.`);
    return tokens[at++];
  };
  const sum = (): Node => {
    let left = product();
    while (peek() === '+' || peek() === '-') {
      const op = take();
      const a = left;
      const b = product();
      left = op === '+' ? (x, y) => a(x, y) + b(x, y) : (x, y) => a(x, y) - b(x, y);
    }
    return left;
  };
  const product = (): Node => {
    let left = unary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = take();
      const a = left;
      const b = unary();
      left = op === '*' ? (x, y) => a(x, y) * b(x, y) : op === '/' ? (x, y) => a(x, y) / (b(x, y) || 1e-9) : (x, y) => a(x, y) % (b(x, y) || 1e-9);
    }
    return left;
  };
  const unary = (): Node => {
    if (peek() === '-') {
      take();
      const a = unary();
      return (x, y) => -a(x, y);
    }
    const base = atom();
    if (peek() !== '^') return base;
    take();
    const power = unary();
    return (x, y) => base(x, y) ** power(x, y);
  };
  const atom = (): Node => {
    const t = take();
    if (t === undefined) throw new Error('Something is missing at the end.');
    if (/^[\d.]/.test(t)) {
      const n = Number(t);
      return () => n;
    }
    if (t === '(') {
      if (++depth > 40) throw new Error('That’s nested too deeply.');
      const inner = sum();
      take(')');
      depth--;
      return inner;
    }
    const name = t.toLowerCase();
    if (name === 'x') return (x) => x;
    if (name === 'y') return (_, y) => y;
    if (name === 'r') return (x, y) => Math.hypot(x, y);
    if (name === 'pi') return () => Math.PI;
    const fn = Object.hasOwn(functions, name) ? functions[name] : undefined;
    if (!fn) throw new Error(`“${t}” isn’t something this understands.`);
    take('(');
    const args: Node[] = [sum()];
    while (peek() === ',') {
      take();
      args.push(sum());
    }
    take(')');
    return (x, y) => fn(...args.map((a) => a(x, y)));
  };
  const root = sum();
  if (at < tokens.length) throw new Error(`“${tokens[at]}” doesn’t belong there.`);
  return root;
}

/** A height field from a picture: light parts are high. The picture never leaves the browser. */
export async function fieldFromImage(file: File): Promise<{ field: ContourField; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const w = 120;
  const h = Math.max(20, Math.min(240, Math.round((bitmap.height / bitmap.width) * w)));
  const canvas = new OffscreenCanvas(w, h);
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.fillStyle = '#000';
  context.fillRect(0, 0, w, h);
  context.filter = 'blur(2px)';
  context.drawImage(bitmap, 0, 0, w, h);
  const { data } = context.getImageData(0, 0, w, h);
  const ratio = bitmap.width / bitmap.height;
  bitmap.close();
  const at = (x: number, y: number) => {
    const i = (Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))) * 4;
    return (data[i]! * 0.2126 + data[i + 1]! * 0.7152 + data[i + 2]! * 0.0722) / 255;
  };
  const field: ContourField = (x, y) => {
    const u = ((x / Math.max(1, ratio) + 1) / 2) * (w - 1);
    const v = ((y / Math.max(1, 1 / ratio) + 1) / 2) * (h - 1);
    const i = Math.floor(u);
    const j = Math.floor(v);
    const fu = u - i;
    const fv = v - j;
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * fu;
    const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fu;
    return top + (bottom - top) * fv;
  };
  return { field, width: 1200, height: Math.round(1200 / ratio) };
}

/** Evenly thins a drawn line and takes the shake out of it. */
export function tidyOutline(points: [number, number][]): [number, number][] {
  if (points.length < 8) return points;
  const lengths = [0];
  for (let i = 1; i <= points.length; i++) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i % points.length]!;
    lengths.push(lengths[i - 1]! + Math.hypot(bx - ax, by - ay));
  }
  const total = lengths[points.length]!;
  const count = 72;
  let j = 0;
  let out = Array.from({ length: count }, (_, i): [number, number] => {
    const target = (total * i) / count;
    while (lengths[j + 1]! < target) j++;
    const [ax, ay] = points[j]!;
    const [bx, by] = points[(j + 1) % points.length]!;
    const t = (target - lengths[j]!) / (lengths[j + 1]! - lengths[j]! || 1);
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  });
  for (let k = 0; k < 2; k++) {
    out = out.map(([x, y], i) => {
      const a = out[(i + count - 1) % count]!;
      const b = out[(i + 1) % count]!;
      return [x * 0.5 + (a[0] + b[0]) * 0.25, y * 0.5 + (a[1] + b[1]) * 0.25];
    });
  }
  return out.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);
}
