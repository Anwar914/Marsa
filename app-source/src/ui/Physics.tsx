import { useStore } from '../store';
import { CAR, sim, startScenario, resetSim, usePhys, VIS, type Snapshot } from '../three/physics';
import { useL, SpeakBtn } from './common';
import { Icon } from './icons';
import { getPart } from '../data';

/** Semicircular SVG gauge. */
function Gauge({ value, max, label, unit, red, size = 150 }: { value: number; max: number; label: string; unit: string; red?: number; size?: number }) {
  const R = 60, cx = 75, cy = 72, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
  const ang = (v: number) => a0 + (a1 - a0) * Math.min(1, Math.max(0, v / max));
  const pt = (a: number, r = R) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const arc = (from: number, to: number) => { const [x0, y0] = pt(from), [x1, y1] = pt(to); return `M${x0} ${y0} A${R} ${R} 0 ${to - from > Math.PI ? 1 : 0} 1 ${x1} ${y1}`; };
  const [nx, ny] = pt(ang(value), R - 10);
  const ticks = Array.from({ length: 11 }, (_, i) => i);
  return (
    <svg viewBox="0 0 150 118" width={size} className="text-slate-700 dark:text-slate-200" role="img" aria-label={`${label}: ${Math.round(value)} ${unit}`}>
      <path d={arc(a0, a1)} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="9" strokeLinecap="round" />
      {red !== undefined && <path d={arc(ang(red), a1)} fill="none" stroke="#ef4444" strokeOpacity=".7" strokeWidth="9" />}
      <path d={arc(a0, Math.max(a0 + 0.001, ang(value)))} fill="none" className="stroke-brand-500 dark:stroke-accent" strokeWidth="9" strokeLinecap="round" />
      {ticks.map((i) => { const a = a0 + ((a1 - a0) * i) / 10; const [x0, y0] = pt(a, R + 7); const [x1, y1] = pt(a, R + 11); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="currentColor" strokeOpacity=".4" />; })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4" fill="#f97316" />
      <text x={cx} y={cy + 26} textAnchor="middle" fontSize="20" fontWeight="800" fill="currentColor">{Math.round(value)}</text>
      <text x={cx} y={cy + 40} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".6">{unit} · {label}</text>
    </svg>
  );
}

function ForceBars({ s, big = false }: { s: Snapshot; big?: boolean }) {
  const L = useL();
  const rows: [string, string, number, string][] = [
    [L('Traction force', 'Zugkraft'), 'traction-force', s.fDrive, 'bg-emerald-500'],
    [L('Air drag', 'Luftwiderstand'), 'aerodynamic-drag', s.fDrag, 'bg-sky-400'],
    [L('Rolling resistance', 'Rollwiderstand'), 'rolling-resistance', s.fRoll, 'bg-amber-400'],
    [L('Brake force', 'Bremskraft'), 'braking-distance', s.fBrake, 'bg-rose-500'],
  ];
  const max = Math.max(4000, ...rows.map((r) => Math.abs(r[2])));
  return (
    <div className={big ? 'space-y-2' : 'space-y-1.5'}>
      {rows.map(([label, id, v, c]) => (
        <button key={id} onClick={() => !big && useStore.getState().select(id)} className={`grid w-full items-center gap-2 text-left ${big ? 'grid-cols-[11rem_1fr_5.5rem] text-[15px]' : 'grid-cols-[7.5rem_1fr_4.5rem] text-xs'}`}>
          <span className="truncate text-slate-600 dark:text-slate-300">{label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><span className={`block h-full rounded-full ${c}`} style={{ width: `${(Math.abs(v) / max) * 100}%` }} /></span>
          <span className="text-right font-semibold tabular-nums">{Math.round(v).toLocaleString()} N</span>
        </button>
      ))}
    </div>
  );
}

export function PhysicsPanel() {
  const L = useL();
  const s = usePhys((x) => x.snap);
  const playing = useStore((x) => x.playing);
  if (!s) return null;
  const set = (patch: Partial<typeof sim>) => { Object.assign(sim, patch, { scenario: 'free' }); if (!useStore.getState().playing) useStore.setState({ playing: true }); };
  const kmh = s.v * 3.6;
  const val = (label: string, v: string, id?: string) => (
    <button onClick={() => id && useStore.getState().select(id)} className="rounded-lg bg-slate-100 px-2 py-1.5 text-left dark:bg-slate-800/70">
      <div className="text-[10px] text-slate-500">{label}</div><div className="text-sm font-bold tabular-nums">{v}</div>
    </button>
  );
  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 font-mono text-lg font-bold text-accent">M</span>
        <div><div className="label">{L('Module', 'Modul')} M</div><h2 className="text-lg font-bold leading-tight">{L('Driving physics', 'Fahrphysik')}</h2>
          <p className="text-xs text-slate-500">{L('A 1,400 kg rear-wheel-drive car, computed live. Click a value to learn the term.', 'Ein 1.400-kg-Auto mit Hinterradantrieb, live berechnet. Wert anklicken = Begriff lernen.')}</p></div>
      </div>
      <div className="flex justify-around">
        <Gauge value={kmh} max={200} label={L('speed', 'Tempo')} unit="km/h" size={150} />
        <Gauge value={s.rpm} max={7000} red={CAR.redline} label={L('engine speed', 'Drehzahl')} unit="rpm" size={150} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <span className="rounded-md bg-slate-900 px-2 py-1 font-mono font-bold text-accent">{L('Gear', 'Gang')} {s.gear}</span>
        {s.clutchSlip && <span className="rounded-md bg-amber-500/15 px-2 py-1 font-semibold text-amber-700 dark:text-amber-300">{L('clutch slipping', 'Kupplung schleift')}</span>}
        {s.slip && <span className="rounded-md bg-rose-500/15 px-2 py-1 font-semibold text-rose-600">{L('wheelspin limit', 'Traktionsgrenze')}</span>}
        {s.abs && <span className="rounded-md bg-rose-500/15 px-2 py-1 font-semibold text-rose-600">ABS</span>}
        {s.rpm >= CAR.redline && <span className="rounded-md bg-rose-500/15 px-2 py-1 font-semibold text-rose-600">{L('rev limiter', 'Drehzahlbegrenzer')}</span>}
      </div>

      <div className="card space-y-2">
        <label className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2 text-xs"><span className="font-semibold">{L('Accelerator', 'Gaspedal')}</span>
          <input type="range" min={0} max={1} step={0.01} value={s.throttle} onChange={(e) => set({ throttle: +e.target.value, brake: 0 })} className="accent-emerald-500" /><span className="text-right tabular-nums">{Math.round(s.throttle * 100)}%</span></label>
        <label className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-2 text-xs"><span className="font-semibold">{L('Brake pedal', 'Bremspedal')}</span>
          <input type="range" min={0} max={1} step={0.01} value={s.brake} onChange={(e) => set({ brake: +e.target.value, throttle: 0, brakeStart: +e.target.value > 0 && sim.brakeStart === null ? sim.dist : sim.brakeStart, brakeDist: null })} className="accent-rose-500" /><span className="text-right tabular-nums">{Math.round(s.bar)} bar</span></label>
        <div className="flex items-center gap-1">
          <span className="w-[6.5rem] text-xs font-semibold">{L('Gear', 'Gang')}</span>
          {[1, 2, 3, 4, 5].map((g) => <button key={g} onClick={() => set({ gear: g, auto: false })} className={`btn h-7 w-7 px-0 ${!s.auto && s.gear === g ? 'btn-on' : 'btn-ghost'}`}>{g}</button>)}
          <button onClick={() => set({ auto: true })} className={`btn h-7 ${s.auto ? 'btn-on' : 'btn-ghost'}`}>Auto</button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <button className="btn btn-primary" onClick={() => { startScenario('launch'); useStore.setState({ playing: true }); }}>0–100 km/h</button>
          <button className="btn btn-ghost" onClick={() => { startScenario('brake'); useStore.setState({ playing: true }); }}>{L('Brake 100→0', 'Bremsen 100→0')}</button>
          <button className="btn btn-ghost" onClick={() => { resetSim(); useStore.setState({ playing: true }); }}><Icon name="reset" size={13} />Reset</button>
        </div>
        {!playing && <p className="text-[11px] text-amber-600">{L('Simulation paused – press play in the toolbar.', 'Simulation pausiert – oben auf Play drücken.')}</p>}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {val(L('Engine torque', 'Motormoment'), `${Math.round(s.te)} Nm`, 'torque')}
        {val(L('Power', 'Leistung'), `${Math.max(0, Math.round(s.power))} kW`, 'power')}
        {val(L('Acceleration', 'Beschleunigung'), `${s.a.toFixed(2)} m/s²`, 'acceleration')}
        {val(L('Wheel torque', 'Radmoment'), `${Math.round(s.tw)} Nm`, 'gear-ratio')}
        {val(L('Kinetic energy', 'Kin. Energie'), `${Math.round(s.ke)} kJ`, 'kinetic-energy')}
        {val(L('Distance', 'Strecke'), `${Math.round(s.dist)} m`)}
      </div>
      <div className="card"><div className="label mb-2">{L('Forces on the car', 'Kräfte am Fahrzeug')}</div><ForceBars s={s} /></div>
      <div className="grid grid-cols-2 gap-1.5">
        <div className="rounded-lg border border-emerald-500/40 p-2"><div className="text-[10px] text-slate-500">0–100 km/h</div><div className="text-lg font-bold">{s.t0100 !== null ? `${s.t0100.toFixed(1)} s` : '–'}</div></div>
        <div className="rounded-lg border border-rose-500/40 p-2"><div className="text-[10px] text-slate-500">{L('Braking distance', 'Bremsweg')}</div><div className="text-lg font-bold">{s.brakeDist !== null ? `${s.brakeDist.toFixed(1)} m` : '–'}</div></div>
      </div>
      <details className="card text-xs leading-relaxed">
        <summary className="cursor-pointer font-semibold">{L('Formulas & model', 'Formeln & Modell')}</summary>
        <ul className="mt-2 space-y-1 font-mono text-[11px]">
          <li>F_drive = T · i_gear · i_final · η / r <span className="font-sans text-slate-500">(η = {CAR.eff}, r = {CAR.wheelR} m, i_final = {CAR.final})</span></li>
          <li>F_drag = ½ · ρ · c_w·A · v² <span className="font-sans text-slate-500">(c_w·A = {CAR.cdA} m²)</span></li>
          <li>F_roll = c_r · m · g <span className="font-sans text-slate-500">(c_r = {CAR.crr})</span></li>
          <li>T_brake = μ · 2 · p · A_piston · r_eff <span className="font-sans text-slate-500">(μ = {CAR.muPad})</span></li>
          <li>a = (F_drive − F_drag − F_roll − F_brake) / m_eff</li>
          <li>P = T · 2π · n / 60</li>
        </ul>
        <p className="mt-2 text-slate-500">{L(`Simplified model: constant efficiency, no tyre slip curve (grip limit only), rotating masses approximated. Rotating parts in 3D are shown ${Math.round(1 / VIS)}× slower.`, `Vereinfachtes Modell: konstanter Wirkungsgrad, keine Reifenschlupfkurve (nur Haftgrenze), rotierende Massen angenähert. Drehteile in 3D ${Math.round(1 / VIS)}× verlangsamt.`)}</p>
      </details>
    </div>
  );
}

/** Caption overlay for the rendered physics film. */
export function PhysicsFilmOverlay() {
  const s = usePhys((x) => x.snap);
  if (!s) return null;
  const phase = s.t0100 === null ? ['Full throttle: 0 → 100 km/h', 'Vollgas: 0 → 100 km/h'] : s.brake > 0 || s.brakeDist !== null ? ['Full braking: 100 → 0 km/h', 'Vollbremsung: 100 → 0 km/h'] : ['Coasting', 'Ausrollen'];
  return (
    <>
      <div className="pointer-events-none absolute left-8 top-6 rounded-2xl bg-slate-950/75 px-5 py-3 backdrop-blur">
        <div className="text-xs font-semibold uppercase tracking-[.25em] text-slate-400">Driving physics · Fahrphysik</div>
        <div className="text-2xl font-bold text-accent">{phase[0]}</div>
        <div className="text-lg text-slate-300">{phase[1]}</div>
      </div>
      <div className="pointer-events-none absolute bottom-6 left-8 w-[46rem] rounded-2xl bg-slate-950/80 p-4 text-slate-100 backdrop-blur">
        <div className="flex items-center gap-4">
          <Gauge value={s.v * 3.6} max={200} label="speed" unit="km/h" size={190} />
          <Gauge value={s.rpm} max={7000} red={CAR.redline} label="engine speed" unit="rpm" size={190} />
          <div className="flex-1 space-y-2">
            <div className="flex gap-2 text-sm"><span className="rounded bg-accent px-2 py-0.5 font-mono font-bold text-accent-ink">Gear {s.gear}</span>{s.abs && <span className="rounded bg-rose-500 px-2 py-0.5 font-bold">ABS</span>}{s.slip && <span className="rounded bg-rose-500 px-2 py-0.5 font-bold">Traction limit</span>}</div>
            <div className="text-sm">Torque <b>{Math.round(s.te)} Nm</b> · Power <b>{Math.max(0, Math.round(s.power))} kW</b> · a <b>{s.a.toFixed(1)} m/s²</b></div>
            <div className="text-sm">0–100: <b className="text-accent">{s.t0100 !== null ? `${s.t0100.toFixed(1)} s` : '…'}</b> · Braking distance: <b className="text-accent">{s.brakeDist !== null ? `${s.brakeDist.toFixed(1)} m` : '…'}</b></div>
          </div>
        </div>
        <div className="mt-2"><ForceBars s={s} big /></div>
      </div>
    </>
  );
}
