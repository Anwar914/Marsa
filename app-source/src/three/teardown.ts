import * as THREE from 'three';
import { PART_MAP } from '../data';
import { registry } from './registry';

/** Disassembly order for the full car (modules A/B). */
export const STAGES = [
  { en: 'Body panels & glass', de: 'Karosserie & Scheiben', lift: [0, 0.25, 0], spread: 0.9 },
  { en: 'Interior', de: 'Innenraum', lift: [0, 1.35, 0], spread: 0.35 },
  { en: 'Wheels & brakes', de: 'Räder & Bremsen', lift: [0, 0.05, 0], spread: 0.75 },
  { en: 'Engine bay', de: 'Motorraum', lift: [0.55, 1.0, 0], spread: 0.55 },
  { en: 'Drivetrain & exhaust', de: 'Antriebsstrang & Abgasanlage', lift: [0, 0.6, 0], spread: 0.45 },
  { en: 'Suspension & steering', de: 'Fahrwerk & Lenkung', lift: [0, 0.3, 0], spread: 0.3 },
] as const;
export const STAGE_SECONDS = 2.6;

const WHEELS = new Set(['tire', 'rim', 'hubcap', 'wheel', 'brake-disc', 'brake-caliper', 'brake-drum', 'backing-plate', 'wheel-hub', 'brake-pads', 'splash-shield']);
const DRIVE = new Set(['transmission', 'clutch', 'torque-converter', 'driveshaft', 'differential', 'axle-shaft', 'cv-joint', 'exhaust-system', 'flywheel']);
export function stageOf(id: string): number {
  if (WHEELS.has(id)) return 2;
  if (DRIVE.has(id)) return 4;
  if (id === 'rearview-mirror') return 1;
  const c = PART_MAP[id]?.category;
  if (c === 'exterior' || id === 'body-structure') return 0;
  if (c === 'interior') return 1;
  if (c === 'engine' || c === 'electrical' || c === 'filters' || c === 'engineTypes') return 3;
  if (c === 'drivetrain') return 4;
  return 5;
}

function partIdOf(o: THREE.Object3D): string | null {
  let id: string | null = null;
  o.traverse((c) => { if (!id && (c as THREE.Mesh).isMesh && c.userData.partId) id = c.userData.partId; });
  return id;
}

/** Compute a world-space flight vector for every mounted part and store it (in parent-local space) on the part group. */
export function computeTeardown() {
  const objs = new Set<THREE.Object3D>();
  registry.forEach((set) => set.forEach((o) => objs.add(o)));
  const items: { o: THREE.Object3D; stage: number; c: THREE.Vector3 }[] = [];
  const box = new THREE.Box3();
  objs.forEach((o) => {
    const id = partIdOf(o);
    if (!id || id === 'body-structure') return;
    const saved = o.position.clone();
    o.position.set(0, 0, 0); o.updateWorldMatrix(true, true);
    box.setFromObject(o);
    o.position.copy(saved);
    if (box.isEmpty()) return;
    items.push({ o, stage: stageOf(id), c: box.getCenter(new THREE.Vector3()) });
  });
  const centers = STAGES.map((_, s) => {
    const list = items.filter((i) => i.stage === s);
    const v = new THREE.Vector3();
    list.forEach((i) => v.add(i.c));
    return list.length ? v.multiplyScalar(1 / list.length) : v;
  });
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const { o, stage, c } of items) {
    const S = STAGES[stage];
    const dir = c.clone().sub(centers[stage]);
    if (stage === 2) dir.y = 0; // wheels slide sideways/out
    if (dir.lengthSq() < 1e-6) dir.set(0, 1, 0);
    const len = dir.length();
    dir.normalize().multiplyScalar(S.spread * (0.6 + Math.min(1.2, len)));
    dir.add(new THREE.Vector3(...S.lift));
    if (stage === 2) dir.add(new THREE.Vector3(0, 0, Math.sign(c.z || 1) * 0.6));
    const parent = o.parent!;
    parent.updateWorldMatrix(true, false);
    a.copy(c); b.copy(c).add(dir);
    parent.worldToLocal(a); parent.worldToLocal(b);
    o.userData.tdOffset = b.sub(a).clone();
    o.userData.tdStage = stage;
  }
  return items.length;
}

export function clearTeardown() {
  registry.forEach((set) => set.forEach((o) => { delete o.userData.tdOffset; delete o.userData.tdStage; }));
}

/** Part ids (unique) currently mounted for a stage, for captions. */
export function stageParts(stage: number): string[] {
  const ids = new Set<string>();
  registry.forEach((set, id) => { if (set.size && PART_MAP[id] && stageOf(id) === stage) ids.add(id); });
  return [...ids];
}
export const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
