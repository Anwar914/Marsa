import type { ModuleId } from '../../types';
import { box, cyl, sphere, tube, helix, arc, type Diagram, type Shape, type V3 } from './iso';

const ALU = '#a9b7bd', STEEL = '#8a969c', DARK = '#4b5563', IRON = '#6b6f74', RUST = '#9a5b3c', RED = '#d64545', BLACK = '#24292e',
  RUBBER = '#2b3036', CHROME = '#d9dee2', GREEN = '#3fa66a', YELLOW = '#e5b931', COPPER = '#c47a3a', CERAMIC = '#f2f0ea', ORANGE = '#f59e0b', TEAL = '#1f9480', BLUE = '#3b82f6', PAINT = '#155e63';
const S = (...g: Shape[][]) => g.flat();

function engine(): Diagram {
  const X = [0, 1, 2, 3];
  const up = [true, false, false, true]; // cylinders 1 & 4 at TDC, 2 & 3 at BDC (flat-plane crank)
  const sh: Shape[][] = [];
  // intake manifold & throttle body (far side, -z)
  X.forEach((x) => sh.push(tube([[x, 1.55, -0.6], [x, 1.9, -1.0], [x, 2.15, -1.25]], 0.16, '#3d4650', { part: 'intake-manifold' })));
  sh.push(cyl([-0.4, 2.2, -1.3], [3.4, 2.2, -1.3], 0.22, '#3d4650', { part: 'intake-manifold' }));
  sh.push(cyl([-0.95, 2.2, -1.3], [-0.4, 2.2, -1.3], 0.2, ALU, { part: 'throttle-body' }));
  // timing belt drive at the front (-x)
  sh.push(tube([[-0.85, -0.85, 0], [-0.85, -0.45, -0.25], [-0.85, 2.3, -0.55], [-0.85, 2.62, -0.22], [-0.85, 2.62, 0.22], [-0.85, 2.3, 0.55], [-0.85, 0.8, 0.62], [-0.85, -0.45, 0.25], [-0.85, -0.85, 0]], 0.07, BLACK, { part: 'timing-belt', closed: true }));
  sh.push(cyl([-0.95, -0.6, 0], [-0.8, -0.6, 0], 0.24, DARK, { part: 'crankshaft' }));
  sh.push(cyl([-0.95, 2.3, -0.25], [-0.8, 2.3, -0.25], 0.32, DARK, { part: 'camshaft' }), cyl([-0.95, 2.3, 0.25], [-0.8, 2.3, 0.25], 0.32, DARK, { part: 'camshaft' }));
  sh.push(cyl([-0.95, 0.8, 0.55], [-0.8, 0.8, 0.55], 0.17, DARK, { part: 'water-pump' }), cyl([-0.8, 0.8, 0.55], [-0.45, 0.8, 0.55], 0.2, ALU, { part: 'water-pump' }));
  // oil pan + block (translucent, x-ray style)
  sh.push(box([-0.6, -1.6, -0.55], [4.2, 0.55, 1.1], '#5b6670', { part: 'oil-pan' }));
  sh.push(box([-0.6, -1.05, -0.6], [4.2, 2.45, 1.2], ALU, { part: 'engine-block', op: 0.25 }));
  // crankshaft
  sh.push(cyl([-0.8, -0.6, 0], [3.9, -0.6, 0], 0.1, STEEL, { part: 'crankshaft' }));
  X.forEach((x, i) => { const py = up[i] ? -0.25 : -0.95; sh.push(box([x - 0.2, Math.min(py, -0.6) - 0.08, -0.12], [0.08, 0.5, 0.24], STEEL, { part: 'crankshaft' }), box([x + 0.12, Math.min(py, -0.6) - 0.08, -0.12], [0.08, 0.5, 0.24], STEEL, { part: 'crankshaft' }), cyl([x - 0.13, py, 0], [x + 0.13, py, 0], 0.08, CHROME, { part: 'crankshaft' })); });
  // cylinders, connecting rods, pistons
  X.forEach((x) => sh.push(cyl([x, -0.2, 0], [x, 1.38, 0], 0.4, '#c9d3d8', { part: 'cylinder', op: 0.28 })));
  X.forEach((x, i) => { const pin = up[i] ? -0.25 : -0.95, py = up[i] ? 0.95 : 0.25; sh.push(tube([[x, pin, 0], [x, py - 0.12, 0]], 0.12, STEEL, { part: 'connecting-rod' })); sh.push(cyl([x, py - 0.25, 0], [x, py + 0.2, 0], 0.37, '#b8c4c9', { part: 'piston' })); sh.push(cyl([x, py + 0.06, 0], [x, py + 0.1, 0], 0.375, DARK, { part: 'piston-rings' }), cyl([x, py - 0.03, 0], [x, py + 0.0, 0], 0.375, DARK, { part: 'piston-rings' })); });
  // cylinder head, valves, springs, plugs, camshafts
  sh.push(box([-0.6, 1.4, -0.6], [4.2, 0.55, 1.2], ALU, { part: 'cylinder-head', op: 0.45 }));
  X.forEach((x) => {
    sh.push(cyl([x, 1.42, -0.22], [x, 1.47, -0.22], 0.13, STEEL, { part: 'intake-valve' }), tube([[x, 1.45, -0.22], [x, 2.15, -0.22]], 0.06, STEEL, { part: 'intake-valve' }));
    sh.push(cyl([x, 1.42, 0.22], [x, 1.47, 0.22], 0.11, DARK, { part: 'exhaust-valve' }), tube([[x, 1.45, 0.22], [x, 2.15, 0.22]], 0.06, DARK, { part: 'exhaust-valve' }));
    sh.push(helix([x, 1.75, -0.22], [x, 2.12, -0.22], 0.09, 5, GREEN, 0.035, { part: 'valve-spring' }), helix([x, 1.75, 0.22], [x, 2.12, 0.22], 0.09, 5, GREEN, 0.035, { part: 'valve-spring' }));
  });
  sh.push(cyl([-0.8, 2.3, -0.25], [3.9, 2.3, -0.25], 0.08, STEEL, { part: 'camshaft' }), cyl([-0.8, 2.3, 0.25], [3.9, 2.3, 0.25], 0.08, STEEL, { part: 'camshaft' }));
  X.forEach((x) => { sh.push(cyl([x - 0.06, 2.3, -0.25], [x + 0.06, 2.3, -0.25], 0.16, CHROME, { part: 'camshaft' }), cyl([x - 0.06, 2.3, 0.25], [x + 0.06, 2.3, 0.25], 0.16, CHROME, { part: 'camshaft' })); });
  X.forEach((x) => sh.push(cyl([x, 1.5, 0], [x, 1.95, 0], 0.05, STEEL, { part: 'spark-plug' }), cyl([x, 1.95, 0], [x, 2.6, 0], 0.07, CERAMIC, { part: 'spark-plug' })));
  // flywheel (rear, +x), oil filter, alternator, exhaust manifold (near side +z)
  sh.push(cyl([3.95, -0.6, 0], [4.12, -0.6, 0], 1.0, IRON, { part: 'flywheel' }));
  sh.push(cyl([1.5, -0.55, 0.6], [1.5, -0.55, 1.15], 0.24, BLUE, { part: 'oil-filter' }));
  sh.push(cyl([-0.55, 0.0, 1.05], [0.3, 0.0, 1.05], 0.32, ALU, { part: 'alternator' }), cyl([-0.85, 0.0, 1.05], [-0.55, 0.0, 1.05], 0.15, DARK, { part: 'alternator' }));
  X.forEach((x) => sh.push(tube([[x, 1.6, 0.6], [x, 1.5, 0.95], [x * 0.75 + 0.4, 0.95, 1.3], [1.6, 0.4, 1.45]], 0.17, RUST, { part: 'exhaust-manifold' })));
  sh.push(tube([[1.6, 0.4, 1.45], [1.7, -0.6, 1.5], [2.6, -1.4, 1.5]], 0.22, RUST, { part: 'exhaust-manifold' }));
  return {
    titleEn: 'Inline-four engine (cutaway)', titleDe: 'Reihenvierzylinder (Schnitt)', noteEn: 'Cylinders 1 & 4 at top dead centre, 2 & 3 at bottom dead centre (flat-plane crankshaft).', noteDe: 'Zylinder 1 & 4 im oberen, 2 & 3 im unteren Totpunkt (180°-Kurbelwelle).',
    shapes: S(...sh),
    labels: [
      { part: 'camshaft', at: [3.9, 2.3, 0.25] }, { part: 'valve-spring', at: [3, 2.0, 0.22] }, { part: 'spark-plug', at: [2, 2.6, 0] }, { part: 'intake-valve', at: [1, 1.8, -0.22] }, { part: 'exhaust-valve', at: [3, 1.6, 0.22] },
      { part: 'cylinder-head', at: [3.6, 1.7, 0.6] }, { part: 'piston', at: [3, 1.0, 0.37] }, { part: 'piston-rings', at: [0, 1.0, 0.38] }, { part: 'cylinder', at: [2, 1.2, 0.4] }, { part: 'connecting-rod', at: [2, -0.3, 0] },
      { part: 'crankshaft', at: [2.6, -0.6, 0.1] }, { part: 'engine-block', at: [3.6, 0.2, 0.6] }, { part: 'oil-pan', at: [3.6, -1.35, 0.55] }, { part: 'flywheel', at: [4.12, 0.2, 0.6] }, { part: 'exhaust-manifold', at: [2.3, 0.9, 1.35] },
      { part: 'oil-filter', at: [1.5, -0.55, 1.15] }, { part: 'alternator', at: [-0.1, 0.0, 1.37] }, { part: 'water-pump', at: [-0.6, 0.8, 0.75] }, { part: 'timing-belt', at: [-0.85, 1.6, 0.6] }, { part: 'intake-manifold', at: [1, 2.2, -1.3] }, { part: 'throttle-body', at: [-0.7, 2.2, -1.3] },
    ],
  };
}

function brakes(): Diagram {
  const sh: Shape[][] = [];
  // hydraulics behind (-z)
  sh.push(tube([[-3.3, 2.7, -2.2], [-3.55, 1.5, -2.2]], 0.1, STEEL, { part: 'brake-pedal' }), box([-3.75, 1.3, -2.4], [0.4, 0.15, 0.4], RUBBER, { part: 'brake-pedal' }));
  sh.push(cyl([-3.2, 2.7, -2.2], [-2.0, 2.7, -2.2], 0.2, ALU, { part: 'master-cylinder' }), box([-2.9, 2.85, -2.4], [0.7, 0.35, 0.4], '#d5dbe0', { part: 'master-cylinder', op: 0.85 }));
  sh.push(tube([[-2.0, 2.7, -2.2], [-0.4, 2.6, -1.4], [0.9, 1.9, -0.6], [1.0, 1.25, -0.35]], 0.08, ORANGE, { part: 'brake-line' }));
  sh.push(tube([[-2.0, 2.7, -2.2], [1.5, 2.9, -1.8], [4.0, 2.1, -0.6], [4.0, 1.35, -0.2]], 0.08, ORANGE, { part: 'brake-line' }));
  // disc brake (axis z)
  sh.push(cyl([0, 0, -0.16], [0, 0, -0.13], 1.55, DARK, { part: 'splash-shield' }));
  sh.push(cyl([0, 0, -0.1], [0, 0, 0.12], 1.4, IRON, { part: 'brake-disc' }));
  sh.push(tube(arc([0, 0, 0.125], [0, 0, 1], 1.0, 0, Math.PI * 2, 48), 0.03, '#565b60', { part: 'brake-disc', closed: true }));
  sh.push(cyl([0, 0, 0.12], [0, 0, 0.55], 0.45, STEEL, { part: 'wheel-hub' }));
  [0, 1, 2, 3, 4].forEach((k) => { const a = (k / 5) * Math.PI * 2; sh.push(cyl([Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.5], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.72], 0.04, CHROME, { part: 'wheel-hub' })); });
  sh.push(cyl([0.8, 0.8, -0.5], [0.8, 0.8, -0.3], 0.2, CHROME, { part: 'brake-piston' }));
  sh.push(box([0.45, 0.62, -0.24], [0.7, 0.18, 0.1], '#7b5b45', { part: 'brake-pads' }), box([0.45, 0.62, 0.14], [0.7, 0.18, 0.1], '#7b5b45', { part: 'brake-pads' }));
  sh.push(box([0.4, 0.78, -0.45], [0.8, 0.55, 0.9], RED, { part: 'brake-caliper' }));
  // drum brake (cut open) at x = 4
  const D: V3 = [4.2, 0, 0];
  sh.push(cyl([4.2, 0, -0.2], [4.2, 0, -0.16], 1.3, DARK, { part: 'backing-plate' }));
  sh.push(tube(arc(D, [0, 0, 1], 1.22, Math.PI * 0.05, Math.PI * 0.95, 30), 0.18, IRON, { part: 'brake-drum' }));
  sh.push(tube(arc(D, [0, 0, 1], 1.22, Math.PI * 1.05, Math.PI * 1.95, 30), 0.18, IRON, { part: 'brake-drum' }));
  sh.push(tube(arc(D, [0, 0, 1], 0.95, Math.PI * 0.6, Math.PI * 1.4, 24), 0.12, STEEL, { part: 'brake-shoes' }), tube(arc(D, [0, 0, 1], 0.95, -Math.PI * 0.4, Math.PI * 0.4, 24), 0.12, STEEL, { part: 'brake-shoes' }));
  sh.push(tube(arc(D, [0, 0, 1], 1.07, Math.PI * 0.62, Math.PI * 1.38, 24), 0.1, '#7b5b45', { part: 'brake-lining' }), tube(arc(D, [0, 0, 1], 1.07, -Math.PI * 0.38, Math.PI * 0.38, 24), 0.1, '#7b5b45', { part: 'brake-lining' }));
  sh.push(cyl([3.85, 0.62, 0], [4.55, 0.62, 0], 0.11, ALU, { part: 'wheel-cylinder' }));
  sh.push(helix([3.75, 0.35, 0.02], [4.65, 0.35, 0.02], 0.05, 9, YELLOW, 0.025, { part: 'return-spring' }));
  return {
    titleEn: 'Disc brake, drum brake & hydraulics', titleDe: 'Scheibenbremse, Trommelbremse & Hydraulik', noteEn: 'Drum shown cut open. Pedal → master cylinder → brake lines → pistons.', noteDe: 'Trommel aufgeschnitten. Pedal → Hauptbremszylinder → Leitungen → Kolben.',
    shapes: S(...sh),
    labels: [
      { part: 'brake-pedal', at: [-3.55, 1.4, -2.2] }, { part: 'master-cylinder', at: [-2.6, 2.95, -2.2] }, { part: 'brake-line', at: [-0.4, 2.6, -1.4] }, { part: 'brake-caliper', at: [1.2, 1.3, 0.45] }, { part: 'brake-pads', at: [1.15, 0.7, 0.24] },
      { part: 'brake-piston', at: [0.8, 0.95, -0.5] }, { part: 'brake-disc', at: [-1.0, -0.6, 0.12] }, { part: 'wheel-hub', at: [0, -0.3, 0.6] }, { part: 'splash-shield', at: [-1.3, 0.6, -0.15] },
      { part: 'brake-drum', at: [5.3, -0.4, 0] }, { part: 'brake-shoes', at: [3.3, -0.2, 0] }, { part: 'brake-lining', at: [5.25, 0.25, 0] }, { part: 'wheel-cylinder', at: [4.55, 0.62, 0] }, { part: 'return-spring', at: [4.65, 0.35, 0] }, { part: 'backing-plate', at: [4.2, -1.2, -0.18] },
    ],
  };
}

function suspension(): Diagram {
  const sh: Shape[][] = [];
  sh.push(cyl([-0.65, 0.5, -3.3], [-0.65, 0.5, -1.35], 0.13, ALU, { part: 'steering-rack' }), cyl([-0.65, 0.65, -2.6], [-0.65, 1.05, -2.6], 0.12, ALU, { part: 'steering-rack' }));
  sh.push(tube([[-0.65, 1.05, -2.6], [-1.2, 2.6, -2.9]], 0.08, STEEL, { part: 'steering-column' }));
  sh.push(box([-0.9, -0.05, -3.4], [1.8, 0.22, 0.6], DARK, { part: 'subframe' }), box([0.55, -0.05, -3.0], [0.35, 0.22, 2.0], DARK, { part: 'subframe' }));
  sh.push(tube([[0.95, 0.55, -3.2], [0.95, 0.55, -0.6], [0.55, 0.9, 0.05]], 0.09, BLACK, { part: 'stabilizer-bar' }));
  sh.push(tube([[0.65, 0.12, -1.15], [0, 0.12, 0.2]], 0.13, DARK, { part: 'control-arm' }), tube([[-0.6, 0.12, -1.15], [0, 0.12, 0.2]], 0.13, DARK, { part: 'control-arm' }));
  sh.push(tube([[-0.65, 0.5, -1.35], [-0.6, 0.5, 0.2]], 0.07, CHROME, { part: 'tie-rod' }));
  sh.push(box([-0.13, 0.12, 0.12], [0.26, 1.05, 0.22], IRON, { part: 'steering-knuckle' }), tube([[0, 0.5, 0.22], [-0.6, 0.5, 0.22]], 0.09, IRON, { part: 'steering-knuckle' }));
  sh.push(sphere([0, 0.12, 0.22], 0.12, CHROME, { part: 'ball-joint' }));
  sh.push(cyl([0.02, 1.1, 0.2], [-0.05, 2.75, -0.15], 0.1, YELLOW, { part: 'shock-absorber' }), cyl([-0.05, 2.75, -0.15], [-0.06, 2.85, -0.17], 0.28, DARK, { part: 'shock-absorber' }));
  sh.push(helix([0.0, 1.7, 0.08], [-0.05, 2.7, -0.15], 0.27, 6, GREEN, 0.06, { part: 'coil-spring' }));
  sh.push(cyl([0, 0.6, 0.33], [0, 0.6, 0.37], 0.33, CHROME, { part: 'wheel-bearing' }));
  sh.push(cyl([0, 0.6, 0.37], [0, 0.6, 0.62], 0.25, STEEL, { part: 'wheel-hub' }));
  sh.push(cyl([0, 0.6, 0.62], [0, 0.6, 0.72], 0.72, IRON, { part: 'brake-disc' }), box([0.35, 0.95, 0.52], [0.4, 0.3, 0.32], RED, { part: 'brake-caliper' }));
  sh.push(cyl([0, 0.6, 0.78], [0, 0.6, 1.3], 1.05, RUBBER, { part: 'tire', op: 0.32 }), cyl([0, 0.6, 0.8], [0, 0.6, 1.25], 0.72, STEEL, { part: 'rim', op: 0.3 }));
  return {
    titleEn: 'Front suspension corner (MacPherson) & steering', titleDe: 'Vorderradaufhängung (McPherson) & Lenkung', noteEn: 'Tyre and rim drawn transparent.', noteDe: 'Reifen und Felge transparent dargestellt.',
    shapes: S(...sh),
    labels: [
      { part: 'steering-column', at: [-1.1, 2.4, -2.88] }, { part: 'steering-rack', at: [-0.65, 0.5, -3.1] }, { part: 'subframe', at: [0.9, 0.1, -2.2] }, { part: 'stabilizer-bar', at: [0.95, 0.55, -1.4] }, { part: 'control-arm', at: [0.35, 0.12, -0.5] },
      { part: 'tie-rod', at: [-0.63, 0.5, -0.6] }, { part: 'ball-joint', at: [0, 0.0, 0.22] }, { part: 'steering-knuckle', at: [0.13, 0.9, 0.34] }, { part: 'shock-absorber', at: [0.0, 1.45, 0.12] }, { part: 'coil-spring', at: [0.2, 2.3, -0.05] },
      { part: 'wheel-bearing', at: [0.3, 0.6, 0.35] }, { part: 'wheel-hub', at: [-0.2, 0.6, 0.6] }, { part: 'brake-disc', at: [-0.6, 0.2, 0.72] }, { part: 'brake-caliper', at: [0.75, 1.1, 0.7] }, { part: 'tire', at: [1.0, 0.3, 1.3] }, { part: 'rim', at: [-0.5, 1.1, 1.25] },
    ],
  };
}

function drivetrain(): Diagram {
  const sh: Shape[][] = [];
  const wheel = (x: number, z: number, driven: boolean, part = 'tire') => [cyl([x, 0.65, z - 0.25], [x, 0.65, z + 0.25], 0.65, RUBBER, { part, op: driven ? 1 : 0.55 }), cyl([x, 0.65, z + (z > 0 ? 0.26 : -0.26)], [x, 0.65, z + (z > 0 ? 0.27 : -0.27)], 0.4, STEEL, { part: 'rim', op: driven ? 1 : 0.55 })];
  sh.push(...wheel(-6, -1.7, true), ...wheel(1.6, -1.7, false));
  sh.push(cyl([-6, 0.65, -1.45], [-6, 0.65, -0.25], 0.07, STEEL, { part: 'axle-shaft' }), sphere([-6, 0.65, -1.4], 0.14, RUBBER, { part: 'cv-joint' }), sphere([-6, 0.65, -0.3], 0.14, RUBBER, { part: 'cv-joint' }));
  sh.push(box([-0.3, 0.3, -0.55], [2.4, 1.3, 1.1], ALU, { part: 'engine-block' }), box([-0.3, 1.6, -0.55], [2.4, 0.4, 1.1], '#8d9aa1', { part: 'cylinder-head' }));
  sh.push(cyl([-0.32, 0.65, 0], [-0.45, 0.65, 0], 0.62, IRON, { part: 'flywheel' }), cyl([-0.5, 0.65, 0], [-0.62, 0.65, 0], 0.5, '#7b5b45', { part: 'clutch' }));
  sh.push(box([-2.3, 0.3, -0.4], [1.65, 0.8, 0.8], ALU, { part: 'transmission' }));
  sh.push(cyl([-6.0, 0.65, 0], [-2.3, 0.65, 0], 0.09, STEEL, { part: 'driveshaft' }));
  sh.push(sphere([-6, 0.65, 0], 0.42, IRON, { part: 'differential' }), cyl([-5.8, 0.65, 0], [-5.45, 0.65, 0], 0.18, IRON, { part: 'differential' }));
  sh.push(cyl([-6, 0.65, 0.25], [-6, 0.65, 1.45], 0.07, STEEL, { part: 'axle-shaft' }), sphere([-6, 0.65, 0.3], 0.14, RUBBER, { part: 'cv-joint' }), sphere([-6, 0.65, 1.4], 0.14, RUBBER, { part: 'cv-joint' }));
  // torque flow (animated dashes)
  sh.push(tube([[0.9, 1.0, 0.6], [-0.5, 1.3, 0.1], [-1.5, 1.2, 0.0], [-4, 0.85, 0], [-6, 0.95, 0], [-6, 0.95, 1.6]], 0.07, '#d6ee94', { flow: true, dash: '0.25 0.2' }));
  sh.push(tube([[-6, 0.95, 0], [-6, 0.95, -1.6]], 0.07, '#d6ee94', { flow: true, dash: '0.25 0.2' }));
  sh.push(...wheel(-6, 1.7, true), ...wheel(1.6, 1.7, false));
  return {
    titleEn: 'Drivetrain: torque flow (front engine, rear-wheel drive)', titleDe: 'Antriebsstrang: Kraftfluss (Frontmotor, Hinterradantrieb)', noteEn: 'The animated line shows the torque path. Front wheels are not driven.', noteDe: 'Die animierte Linie zeigt den Kraftfluss. Die Vorderräder werden nicht angetrieben.',
    shapes: S(...sh),
    labels: [
      { part: 'engine-block', at: [1.4, 0.9, 0.55] }, { part: 'flywheel', at: [-0.4, 1.2, 0.2] }, { part: 'clutch', at: [-0.56, 0.3, 0.3] }, { part: 'transmission', at: [-1.5, 1.1, 0.4] }, { part: 'driveshaft', at: [-3.8, 0.65, 0.08] },
      { part: 'differential', at: [-6, 1.05, 0.2] }, { part: 'axle-shaft', at: [-6, 0.65, 0.85] }, { part: 'cv-joint', at: [-6, 0.65, 1.4] }, { part: 'tire', at: [-6, 0.0, 1.95] }, { part: 'rim', at: [-6.3, 0.85, 1.97] },
    ],
  };
}

function electrical(): Diagram {
  const sh: Shape[][] = [];
  sh.push(box([0, 0, 0], [3, 1.8, 1.6], '#2f3740', { part: 'battery-case', op: 0.35 }));
  sh.push(box([0.05, 0.05, 0.05], [2.9, 1.35, 1.5], '#f2d675', { part: 'electrolyte', op: 0.25 }));
  for (let c = 0; c < 6; c++) for (let k = 0; k < 4; k++) {
    const x = 0.12 + c * 0.48 + k * 0.1;
    sh.push(box([x, 0.15, 0.2], [0.03, 1.3, 1.2], k % 2 ? '#7c8790' : '#7c2d12', { part: 'plates' }));
    if (k < 3) sh.push(box([x + 0.05, 0.15, 0.18], [0.015, 1.32, 1.24], '#f5f5f4', { part: 'separator' }));
  }
  sh.push(box([-0.03, 1.8, -0.03], [3.06, 0.14, 1.66], '#1f252b', { part: 'battery-case' }));
  sh.push(cyl([2.5, 1.94, 1.2], [2.5, 2.24, 1.2], 0.15, '#c8a24a', { part: 'positive-terminal' }), cyl([0.5, 1.94, 1.2], [0.5, 2.24, 1.2], 0.14, '#9ca3af', { part: 'negative-terminal' }));
  // spark plug (enlarged ×5)
  const x = 5.2;
  sh.push(tube([[x + 0.3, -0.25, 0], [x + 0.3, -0.45, 0], [x + 0.02, -0.45, 0]], 0.08, STEEL, { part: 'ground-electrode' }));
  sh.push(cyl([x, -0.4, 0], [x, -0.25, 0], 0.04, COPPER, { part: 'center-electrode' }));
  sh.push(cyl([x, -0.3, 0], [x, -0.38, 0], 0.09, BLUE, { part: 'spark-plug-gap', op: 0.35 }));
  sh.push(cyl([x, -0.25, 0], [x, 0.7, 0], 0.27, '#9aa4aa', { part: 'spark-plug' }), helix([x, -0.2, 0], [x, 0.65, 0], 0.275, 8, '#6b7378', 0.03, { part: 'spark-plug' }));
  sh.push(cyl([x, 0.7, 0], [x, 1.05, 0], 0.42, '#b6c0c6', { part: 'spark-plug', seg: 6 }));
  sh.push(cyl([x, 1.05, 0], [x, 2.6, 0], 0.22, CERAMIC, { part: 'ceramic-insulator' }));
  [1.5, 1.75, 2.0, 2.25].forEach((y) => sh.push(cyl([x, y, 0], [x, y + 0.08, 0], 0.25, CERAMIC, { part: 'ceramic-insulator' })));
  sh.push(cyl([x, 2.6, 0], [x, 2.85, 0], 0.1, STEEL, { part: 'spark-plug' }));
  // ignition coil & alternator
  sh.push(cyl([7.2, 0, 0], [7.2, 2.1, 0], 0.26, BLACK, { part: 'ignition-coil' }), box([6.85, 2.1, -0.3], [0.7, 0.45, 0.6], BLACK, { part: 'ignition-coil' }));
  sh.push(cyl([9.2, 0.9, 0], [10.4, 0.9, 0], 0.75, ALU, { part: 'alternator' }), cyl([8.8, 0.9, 0], [9.2, 0.9, 0], 0.32, DARK, { part: 'alternator' }));
  return {
    titleEn: 'Battery, spark plug, ignition coil & alternator', titleDe: 'Batterie, Zündkerze, Zündspule & Lichtmaschine', noteEn: 'Battery case transparent; spark plug enlarged.', noteDe: 'Batteriegehäuse transparent; Zündkerze vergrößert.',
    shapes: S(...sh),
    labels: [
      { part: 'positive-terminal', at: [2.5, 2.24, 1.2] }, { part: 'negative-terminal', at: [0.5, 2.24, 1.2] }, { part: 'battery-case', at: [0, 1.0, 1.6] }, { part: 'plates', at: [1.5, 0.4, 1.4] }, { part: 'separator', at: [2.4, 0.9, 1.42] }, { part: 'electrolyte', at: [3.0, 0.3, 0.8] },
      { part: 'ceramic-insulator', at: [x, 2.2, 0.25] }, { part: 'spark-plug', at: [x + 0.4, 0.9, 0] }, { part: 'center-electrode', at: [x, -0.32, 0] }, { part: 'ground-electrode', at: [x + 0.3, -0.45, 0] }, { part: 'spark-plug-gap', at: [x - 0.08, -0.34, 0] },
      { part: 'ignition-coil', at: [7.2, 1.2, 0.26] }, { part: 'alternator', at: [10.4, 0.9, 0] },
    ],
  };
}

function jack(): Diagram {
  const sh: Shape[][] = [];
  const B: V3 = [0, 0.35, 0], T: V3 = [0, 1.75, 0], Lp: V3 = [-1.05, 1.05, 0], Rp: V3 = [1.05, 1.05, 0];
  sh.push(box([-1.2, 0, -0.45], [2.4, 0.12, 0.9], DARK, { part: 'jack-base' }), box([-0.4, 0.12, -0.3], [0.8, 0.25, 0.6], DARK, { part: 'jack-base' }));
  for (const z of [-0.22, 0.22]) sh.push(tube([B, Lp].map((p) => [p[0], p[1], z] as V3), 0.14, '#64748b', { part: 'lever-arms' }), tube([B, Rp].map((p) => [p[0], p[1], z] as V3), 0.14, '#64748b', { part: 'lever-arms' }), tube([Lp, T].map((p) => [p[0], p[1], z] as V3), 0.14, '#64748b', { part: 'lever-arms' }), tube([Rp, T].map((p) => [p[0], p[1], z] as V3), 0.14, '#64748b', { part: 'lever-arms' }));
  for (const p of [B, Lp, Rp, T]) sh.push(cyl([p[0], p[1], -0.32], [p[0], p[1], 0.32], 0.07, CHROME, { part: 'pivot' }));
  sh.push(cyl([-1.25, 1.05, 0], [1.45, 1.05, 0], 0.045, STEEL, { part: 'threaded-spindle' }), helix([-1.0, 1.05, 0], [1.0, 1.05, 0], 0.06, 22, '#6b7378', 0.02, { part: 'threaded-spindle' }));
  sh.push(tube([[1.45, 1.05, 0], [1.55, 0.55, 0], [2.3, 0.55, 0]], 0.06, STEEL, { part: 'crank' }), cyl([2.3, 0.55, 0], [2.7, 0.55, 0], 0.07, RUBBER, { part: 'crank' }));
  sh.push(box([-0.35, 1.75, -0.3], [0.7, 0.18, 0.6], DARK, { part: 'lifting-saddle' }), box([-0.35, 1.93, 0.18], [0.7, 0.1, 0.12], DARK, { part: 'lifting-saddle' }), box([-0.35, 1.93, -0.3], [0.7, 0.1, 0.12], DARK, { part: 'lifting-saddle' }));
  return {
    titleEn: 'Scissor jack', titleDe: 'Scherenwagenheber', noteEn: 'Turning the crank pulls the side pivots together – the rhombus gets taller.', noteDe: 'Die Kurbel zieht die Seitengelenke zusammen – die Raute wird höher.',
    shapes: S(...sh),
    labels: [{ part: 'lifting-saddle', at: [0, 2.0, 0.3] }, { part: 'lever-arms', at: [0.55, 1.4, 0.22] }, { part: 'pivot', at: [-1.05, 1.05, 0.32] }, { part: 'threaded-spindle', at: [0.5, 1.05, 0.05] }, { part: 'crank', at: [2.5, 0.55, 0.07] }, { part: 'jack-base', at: [0.8, 0.1, 0.45] }],
  };
}

const cache: Partial<Record<ModuleId, Diagram>> = {};
const BUILD: Partial<Record<ModuleId, () => Diagram>> = { engine, engineTypes: engine, brakes, suspension, drivetrain, electrical, jack };
export const hasDiagram = (m: ModuleId) => !!BUILD[m];
export function diagramFor(m: ModuleId): Diagram | null { const b = BUILD[m]; if (!b) return null; return (cache[m] ??= b()); }
