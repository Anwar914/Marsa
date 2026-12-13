import { create } from 'zustand';

/** Vehicle parameters (compact RWD saloon). */
export const CAR = {
  mass: 1400, wheelR: 0.32, gears: [3.6, 2.1, 1.4, 1.0, 0.8], final: 3.7, eff: 0.9,
  idle: 800, redline: 6500, cdA: 0.62, rho: 1.2, crr: 0.012, muTyre: 1.0, rearLoad: 0.55,
  // brakes: front disc Ø54 mm piston, rear drum Ø38 mm wheel cylinder
  pistonF: Math.PI * 0.027 ** 2, pistonR: Math.PI * 0.019 ** 2, muPad: 0.4, rDisc: 0.11, rDrum: 0.1, drumFactor: 1.5, maxBar: 90,
};
/** Full-load torque curve (rpm → Nm). */
const CURVE: [number, number][] = [[800, 120], [1500, 160], [2500, 195], [3500, 210], [4500, 205], [5500, 185], [6500, 160], [7000, 120]];
export function torqueAt(rpm: number) {
  if (rpm <= CURVE[0][0]) return CURVE[0][1];
  for (let i = 1; i < CURVE.length; i++) if (rpm <= CURVE[i][0]) {
    const [r0, t0] = CURVE[i - 1], [r1, t1] = CURVE[i];
    return t0 + ((t1 - t0) * (rpm - r0)) / (r1 - r0);
  }
  return CURVE[CURVE.length - 1][1];
}
export const VIS = 1 / 25; // visual slow-motion for rotating parts

export interface Snapshot {
  t: number; v: number; a: number; rpm: number; gear: number; auto: boolean; throttle: number; brake: number;
  te: number; tw: number; fDrive: number; fDrag: number; fRoll: number; fBrake: number; power: number; bar: number;
  dist: number; ke: number; slip: boolean; abs: boolean; clutchSlip: boolean; scenario: Scenario; t0100: number | null; brakeDist: number | null;
}
export type Scenario = 'free' | 'launch' | 'brake' | 'demo';

/** Mutable simulation state (stepped every frame). */
export const sim = {
  t: 0, v: 0, dist: 0, gear: 1, auto: true, throttle: 0, brake: 0, scenario: 'free' as Scenario,
  phaseT: 0, startT: 0, brakeStart: null as number | null, t0100: null as number | null, brakeDist: null as number | null,
  wheel: 0, crank: 0, out: null as Snapshot | null,
};

export function resetSim() {
  Object.assign(sim, { t: 0, v: 0, dist: 0, gear: 1, throttle: 0, brake: 0, scenario: 'free', phaseT: 0, startT: 0, brakeStart: null, t0100: null, brakeDist: null });
}
export function startScenario(s: Scenario) {
  if (s === 'launch' || s === 'demo') { resetSim(); sim.auto = true; }
  if (s === 'brake') { sim.v = 100 / 3.6; sim.gear = 4; sim.throttle = 0; sim.brakeStart = sim.dist; sim.brakeDist = null; }
  sim.scenario = s; sim.phaseT = 0; sim.startT = sim.t;
}

/** One integration step. Returns the snapshot of forces/values. */
export function step(dt: number): Snapshot {
  const C = CAR;
  sim.t += dt; sim.phaseT += dt;
  // scripted scenarios
  if (sim.scenario === 'launch' || sim.scenario === 'demo') {
    if (sim.t0100 === null) { sim.throttle = sim.phaseT < 0.4 ? sim.phaseT / 0.4 : 1; sim.brake = 0; }
    else if (sim.scenario === 'demo') {
      const since = sim.t - (sim.startT + sim.t0100);
      if (since < 1.2) { sim.throttle = 0; sim.brake = 0; }
      else { if (sim.brakeStart === null) sim.brakeStart = sim.dist; sim.throttle = 0; sim.brake = Math.min(1, (since - 1.2) / 0.3); }
    } else { sim.throttle = 0.25; }
  }
  if (sim.scenario === 'brake') { sim.throttle = 0; sim.brake = Math.min(1, sim.phaseT / 0.3); }

  const g = C.gears[sim.gear - 1] * C.final;
  const wheelRpm = (sim.v / C.wheelR) * 60 / (2 * Math.PI);
  let rpm = wheelRpm * g;
  let clutchSlip = false;
  const launchRpm = C.idle + 300 + sim.throttle * 1800;
  if (rpm < C.idle + 300) { // clutch slipping at low speed
    clutchSlip = sim.throttle > 0.02;
    rpm = clutchSlip ? Math.max(rpm, launchRpm) : C.idle;
  }
  if (sim.auto) {
    if (rpm > 5900 && sim.gear < 5 && sim.brake === 0) sim.gear++;
    else if (rpm < 1500 && sim.gear > 1 && !clutchSlip) sim.gear--;
  }
  const limiter = rpm >= C.redline;
  rpm = Math.min(rpm, C.redline + 100);
  const te = sim.throttle > 0.01 ? (limiter ? 0 : torqueAt(rpm) * sim.throttle) : (rpm > C.idle + 300 ? -18 : 0); // engine braking
  const tw = te * g * C.eff;
  let fDrive = tw / C.wheelR;
  const grip = C.muTyre * C.mass * 9.81 * C.rearLoad;
  const slip = fDrive > grip;
  if (slip) fDrive = grip;
  const fDrag = 0.5 * C.rho * C.cdA * sim.v * sim.v;
  const fRoll = sim.v > 0.05 ? C.crr * C.mass * 9.81 : 0;
  const pressure = sim.brake * C.maxBar * 1e5; // Pa
  const tFront = C.muPad * 2 * pressure * C.pistonF * C.rDisc;            // per front wheel
  const tRear = C.muPad * C.drumFactor * pressure * C.pistonR * 2 * C.rDrum; // per rear wheel (two pistons)
  let fBrake = sim.v > 0.01 ? (2 * tFront + 2 * tRear) / C.wheelR : 0;
  const absLimit = C.muTyre * C.mass * 9.81;
  const abs = fBrake > absLimit;
  if (abs) fBrake = absLimit;
  const mEff = C.mass * (1.04 + 0.0025 * g * g);
  let a = (fDrive - fDrag - fRoll - fBrake) / mEff;
  if (sim.v <= 0 && a < 0) a = 0;
  sim.v = Math.max(0, sim.v + a * dt);
  sim.dist += sim.v * dt;
  if (sim.t0100 === null && (sim.scenario === 'launch' || sim.scenario === 'demo') && sim.v >= 100 / 3.6) sim.t0100 = sim.t - sim.startT;
  if (sim.brakeStart !== null && sim.v === 0 && sim.brakeDist === null && sim.brake > 0) { sim.brakeDist = sim.dist - sim.brakeStart; if (sim.scenario !== 'free') sim.scenario = 'free'; sim.brake = 0; }
  // visuals (slow motion)
  sim.wheel += (sim.v / C.wheelR) * dt * VIS;
  sim.crank += ((rpm * 2 * Math.PI) / 60) * dt * VIS;
  const out: Snapshot = {
    t: sim.t, v: sim.v, a, rpm, gear: sim.gear, auto: sim.auto, throttle: sim.throttle, brake: sim.brake, te, tw, fDrive, fDrag, fRoll, fBrake,
    power: (te * rpm * 2 * Math.PI) / 60 / 1000, bar: pressure / 1e5, dist: sim.dist, ke: (0.5 * C.mass * sim.v * sim.v) / 1000,
    slip, abs, clutchSlip, scenario: sim.scenario, t0100: sim.t0100, brakeDist: sim.brakeDist,
  };
  sim.out = out;
  return out;
}

/** Throttled snapshot for the UI (≈12 Hz). */
export const usePhys = create<{ snap: Snapshot | null }>(() => ({ snap: null }));
