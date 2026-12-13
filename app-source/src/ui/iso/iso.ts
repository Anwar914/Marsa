/** Tiny isometric engine: 3D primitives → projected SVG shapes (viewer at +x,+y,+z). */
export type V3 = [number, number, number];
export interface Shape { d: string; fill: string; stroke?: string; sw?: number; op?: number; dash?: string; flow?: boolean; part?: string }
const C30 = Math.cos(Math.PI / 6);
export const proj = ([x, y, z]: V3): [number, number] => [(x - z) * C30, (x + z) * 0.5 - y];
const VIEW: V3 = [1, 1, 1];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(k >= 1 ? c + (255 - c) * (k - 1) : c * k)));
  return `#${[f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
const path = (pts: [number, number][], close = true) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(3)} ${p[1].toFixed(3)}`).join('') + (close ? 'Z' : '');
function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
interface Opt { part?: string; op?: number }

/** Axis-aligned box from corner o with size s. */
export function box(o: V3, s: V3, color: string, opt: Opt = {}): Shape[] {
  const [x, y, z] = o, [w, h, d] = s;
  const P = (a: number, b: number, c: number) => proj([x + a, y + b, z + c]);
  return [
    { d: path([P(0, h, 0), P(w, h, 0), P(w, h, d), P(0, h, d)]), fill: shade(color, 1.18) },
    { d: path([P(w, 0, 0), P(w, h, 0), P(w, h, d), P(w, 0, d)]), fill: color },
    { d: path([P(0, 0, d), P(w, 0, d), P(w, h, d), P(0, h, d)]), fill: shade(color, 0.82) },
  ].map((s) => ({ ...s, part: opt.part, op: opt.op }));
}
/** Cylinder from a to b (radius r). seg = 6 gives a hex nut. */
export function cyl(a: V3, b: V3, r: number, color: string, opt: Opt & { seg?: number } = {}): Shape[] {
  const ax = norm(sub(b, a));
  const ref: V3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm(cross(ax, ref)), v = cross(ax, u);
  const n = opt.seg ?? 32;
  const ring = (c: V3) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return add(c, add(mul(u, Math.cos(t) * r), mul(v, Math.sin(t) * r))); });
  const ra = ring(a), rb = ring(b);
  const body: Shape = { d: path(hull([...ra, ...rb].map(proj))), fill: color };
  const capB = dot(ax, VIEW) > 0;
  const cap: Shape = { d: path((capB ? rb : ra).map(proj)), fill: shade(color, 1.22) };
  return [body, cap].map((s) => ({ ...s, part: opt.part, op: opt.op }));
}
export function sphere(c: V3, r: number, color: string, opt: Opt = {}): Shape[] {
  const [x, y] = proj(c);
  return [{ d: `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, fill: color, part: opt.part, op: opt.op },
    { d: `M${x - r * 0.45} ${y - r * 0.35}a${r * 0.28} ${r * 0.2} 0 1 0 ${r * 0.56} 0a${r * 0.28} ${r * 0.2} 0 1 0 ${-r * 0.56} 0Z`, fill: '#ffffff', op: 0.35, part: opt.part }];
}
/** Polyline drawn as a thick stroke (pipes, rods, belts). */
export function tube(pts: V3[], width: number, color: string, opt: Opt & { closed?: boolean; dash?: string; flow?: boolean } = {}): Shape[] {
  return [{ d: path(pts.map(proj), !!opt.closed), fill: 'none', stroke: color, sw: width, part: opt.part, op: opt.op, dash: opt.dash, flow: opt.flow }];
}
export function helix(a: V3, b: V3, r: number, turns: number, color: string, width: number, opt: Opt = {}): Shape[] {
  const ax = norm(sub(b, a)); const ref: V3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm(cross(ax, ref)), v = cross(ax, u), L = sub(b, a);
  const n = Math.ceil(turns * 24);
  const pts: V3[] = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const ang = t * turns * Math.PI * 2; return add(add(a, mul(L, t)), add(mul(u, Math.cos(ang) * r), mul(v, Math.sin(ang) * r))); });
  return tube(pts, width, color, opt);
}
/** Arc of points in a plane (centre c, axis normal n). */
export function arc(c: V3, n: V3, r: number, from: number, to: number, steps = 24): V3[] {
  const ax = norm(n); const ref: V3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm(cross(ax, ref)), v = cross(ax, u);
  return Array.from({ length: steps + 1 }, (_, i) => { const t = from + ((to - from) * i) / steps; return add(c, add(mul(u, Math.cos(t) * r), mul(v, Math.sin(t) * r))); });
}

export interface Diagram { titleEn: string; titleDe: string; noteEn?: string; noteDe?: string; shapes: Shape[]; labels: { part: string; at: V3 }[] }
