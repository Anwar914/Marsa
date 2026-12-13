import { useEffect } from 'react';
import { useStore } from '../store';
import { Viewer } from '../three/Viewer';
import { STAGES, stageParts } from '../three/teardown';
import { getPart } from '../data';
import { Logo } from './icons';
import { PhysicsFilmOverlay } from './Physics';

/** Full-screen 3D view with burned-in captions, used to render the films frame by frame (?film=teardown|physics). */
export function FilmView({ kind }: { kind: string }) {
  useEffect(() => {
    document.documentElement.classList.add('dark');
    const s = useStore.getState();
    if (kind === 'physics') { s.setModule('physics'); useStore.setState({ theme: 'dark', playing: true, xray: true }); }
    else { s.setModule('exterior'); useStore.setState({ theme: 'dark', playing: false, tdMode: true, tdPlaying: false, teardown: 0, showLabels: false }); }
  }, [kind]);
  return (
    <div className="relative h-full w-full bg-slate-950 text-white" data-viewer>
      <Viewer />
      {kind === 'physics' ? <PhysicsFilmOverlay /> : <TeardownFilmOverlay />}
      <div className="pointer-events-none absolute right-6 top-5 flex items-center gap-2 text-sm font-bold tracking-wide text-slate-200"><Logo size={26} />MARSA <span className="font-semibold text-accent">مرسى</span></div>
    </div>
  );
}

function TeardownFilmOverlay() {
  const t = useStore((s) => s.teardown);
  const playing = useStore((s) => s.tdPlaying);
  const stage = Math.min(STAGES.length - 1, Math.max(0, Math.floor(t)));
  const done = t >= STAGES.length;
  const names = stageParts(stage).map((id) => getPart(id)!).filter(Boolean).slice(0, 10);
  const intro = t === 0 && !playing;
  return (
    <>
      {intro && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-slate-950/55">
          <div className="text-sm font-semibold uppercase tracking-[.3em] text-accent">Auto Anatomy 3D</div>
          <div className="mt-2 text-5xl font-extrabold">Car teardown</div>
          <div className="mt-1 text-2xl font-semibold text-slate-300">Auto zerlegen · Schritt für Schritt</div>
        </div>
      )}
      {!intro && (
        <div className="pointer-events-none absolute bottom-8 left-8 w-[34rem] rounded-2xl bg-slate-950/80 p-5 backdrop-blur">
          <div className="flex gap-1.5">
            {STAGES.map((_, i) => <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700"><span className="block h-full bg-accent" style={{ width: `${Math.max(0, Math.min(1, t - i)) * 100}%` }} /></span>)}
          </div>
          <div className="mt-3 text-xs font-semibold uppercase tracking-[.2em] text-slate-400">{done ? 'Complete · Fertig' : `Stage ${stage + 1} / ${STAGES.length}`}</div>
          <div className="text-2xl font-bold text-accent">{STAGES[stage].en}</div>
          <div className="text-lg text-slate-300">{STAGES[stage].de}</div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[15px]">
            {names.map((p) => <div key={p.id} className="truncate">{p.nameEn} <span className="text-slate-400">· {p.nameDe}</span></div>)}
          </div>
        </div>
      )}
    </>
  );
}
