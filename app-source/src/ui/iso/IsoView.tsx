import { useMemo } from 'react';
import { useStore } from '../../store';
import { getPart } from '../../data';
import { handlePartClick } from '../../three/interaction';
import { diagramFor } from './diagrams';
import { proj } from './iso';
import { useL } from '../common';

const K = 100; // model unit → SVG unit

/** Interactive isometric drawing of the current system: click shapes or labels to learn the part. */
export function IsoView() {
  const L = useL();
  const moduleId = useStore((s) => s.moduleId);
  const selected = useStore((s) => s.selectedId);
  const hovered = useStore((s) => s.hoveredId);
  const quizHi = useStore((s) => s.quiz.highlightId);
  const dg = diagramFor(moduleId);

  const layout = useMemo(() => {
    if (!dg) return null;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const sh of dg.shapes) {
      const nums = sh.d.match(/[ML](-?[\d.]+) (-?[\d.]+)/g) ?? [];
      for (const n of nums) { const [x, y] = n.slice(1).split(' ').map(Number); minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    }
    const midX = (minX + maxX) / 2;
    // balance the two label columns: the left half of the anchors (by x) goes left
    const raw = dg.labels.filter((l) => getPart(l.part)).map((l) => { const [x, y] = proj(l.at); return { ...l, x: x * K, y: y * K, left: false }; });
    const byX = [...raw].sort((p, q) => p.x - q.x);
    byX.forEach((a, i) => { a.left = i < Math.ceil(byX.length / 2); });
    const anchors = raw;
    void midX;
    const fs = Math.max(1, ((maxX - minX) * K) / 650); // label scale for wide drawings
    const colGap = 60 * fs, rowH = 34 * fs;
    const cols = { left: anchors.filter((a) => a.left).sort((a, b) => a.y - b.y), right: anchors.filter((a) => !a.left).sort((a, b) => a.y - b.y) };
    const top = minY * K - 20, bottom = maxY * K + 20;
    const place = (list: typeof anchors) => {
      const ys: number[] = [];
      list.forEach((a, i) => ys.push(Math.max(a.y, i ? ys[i - 1] + rowH : top)));
      const over = ys.length ? ys[ys.length - 1] - Math.max(bottom, top + rowH * ys.length) : 0;
      if (over > 0) for (let i = ys.length - 1; i >= 0; i--) { ys[i] -= over; if (i && ys[i] - ys[i - 1] < rowH) ys[i - 1] = ys[i] - rowH; }
      return list.map((a, i) => ({ ...a, ly: ys[i] }));
    };
    const lx = minX * K - colGap, rx = maxX * K + colGap;
    const placed = [...place(cols.left).map((a) => ({ ...a, lx })), ...place(cols.right).map((a) => ({ ...a, lx: rx }))];
    const ly = placed.map((p) => p.ly);
    const vb = [lx - 230 * fs, Math.min(top, ...ly) - 40 * fs, rx - lx + 460 * fs, Math.max(bottom, ...ly) - Math.min(top, ...ly) + 100];
    return { placed, vb, fs };
  }, [dg]);

  if (!dg || !layout) return null;
  const active = (p?: string) => !!p && (p === selected || p === hovered || p === quizHi);
  const hover = (p?: string) => p && useStore.setState({ hoveredId: p });
  const leave = (p?: string) => p && useStore.getState().hoveredId === p && useStore.setState({ hoveredId: null });
  return (
    <div className="absolute inset-0 z-[5] flex flex-col bg-slate-50 dark:bg-slate-950">
      <div className="px-4 pt-16 sm:pt-14">
        <div className="label">{L('Isometric drawing', 'Isometrische Zeichnung')}</div>
        <div className="text-base font-bold text-slate-900 dark:text-white">{L(dg.titleEn, dg.titleDe)}</div>
        {dg.noteEn && <div className="text-xs text-slate-500">{L(dg.noteEn, dg.noteDe ?? dg.noteEn)} {L('Click a part or a label.', 'Bauteil oder Beschriftung anklicken.')}</div>}
      </div>
      <svg viewBox={layout.vb.join(' ')} className="min-h-0 w-full flex-1 select-none" role="img" aria-label={dg.titleEn}>
        <g transform={`scale(${K})`} strokeLinejoin="round" strokeLinecap="round">
          {dg.shapes.map((s, i) => {
            const on = active(s.part);
            const isStroke = s.fill === 'none';
            return (
              <path key={i} d={s.d}
                fill={s.fill} fillOpacity={on && s.op ? Math.max(s.op, 0.75) : s.op}
                stroke={isStroke ? (on ? '#b6e85a' : s.stroke) : on ? '#b6e85a' : 'rgba(0,0,0,.35)'}
                strokeWidth={isStroke ? (s.sw ?? 0.05) * (on ? 1.35 : 1) : on ? 0.035 : 0.012}
                strokeOpacity={isStroke && s.op ? (on ? 1 : s.op) : 1}
                strokeDasharray={s.dash} className={s.flow ? 'iso-flow' : s.part ? 'cursor-pointer' : ''}
                onClick={s.part ? () => handlePartClick(s.part!) : undefined}
                onMouseEnter={() => hover(s.part)} onMouseLeave={() => leave(s.part)}
              />
            );
          })}
        </g>
        {layout.placed.map((a) => {
          const p = getPart(a.part)!;
          const on = active(a.part);
          const left = a.lx < a.x;
          const fs = layout.fs;
          const elbow = left ? a.lx + 24 * fs : a.lx - 24 * fs;
          return (
            <g key={a.part} className="cursor-pointer" onClick={() => handlePartClick(a.part)} onMouseEnter={() => hover(a.part)} onMouseLeave={() => leave(a.part)}>
              <polyline points={`${a.x},${a.y} ${elbow},${a.ly} ${a.lx},${a.ly}`} fill="none" strokeWidth={(on ? 2.2 : 1.1) * fs} className={on ? 'stroke-brand-500 dark:stroke-accent' : 'stroke-slate-400 dark:stroke-slate-500'} />
              <circle cx={a.x} cy={a.y} r={(on ? 5 : 3.5) * fs} className={on ? 'fill-brand-500 dark:fill-accent' : 'fill-slate-500 dark:fill-slate-300'} />
              <text x={left ? a.lx - 8 * fs : a.lx + 8 * fs} y={a.ly - 2 * fs} textAnchor={left ? 'end' : 'start'} fontSize={17 * fs} fontWeight="700" className={on ? 'fill-brand-700 dark:fill-accent' : 'fill-slate-800 dark:fill-slate-100'}>{p.nameEn}</text>
              <text x={left ? a.lx - 8 * fs : a.lx + 8 * fs} y={a.ly + 15 * fs} textAnchor={left ? 'end' : 'start'} fontSize={13 * fs} className="fill-slate-500 dark:fill-slate-400">{p.nameDe}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
