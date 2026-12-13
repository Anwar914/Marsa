import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { getPart } from '../data';
import { STAGES, stageParts } from './teardown';

/** Records the 3D view (with captions drawn into the video) using MediaRecorder; downloads when done. */
export function Recorder() {
  const ctx = useRef<CanvasRenderingContext2D | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const ended = useRef(0);
  useEffect(() => {
    const src = document.querySelector('[data-viewer] canvas') as HTMLCanvasElement;
    const out = document.createElement('canvas');
    out.width = src.width; out.height = src.height;
    ctx.current = out.getContext('2d');
    const stream = (out as any).captureStream(60) as MediaStream;
    const types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'];
    const mime = types.find((t) => (window as any).MediaRecorder?.isTypeSupported?.(t)) ?? '';
    if (!mime) { alert('Video recording is not supported in this browser.'); useStore.setState({ recording: false }); return; }
    const r = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
    r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
    r.onstop = () => {
      const blob = new Blob(chunks.current, { type: mime.split(';')[0] });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `marsa-teardown.${mime.includes('mp4') ? 'mp4' : 'webm'}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    r.start(250);
    rec.current = r;
    return () => { if (r.state !== 'inactive') r.stop(); };
  }, []);

  // priority 1: we render ourselves, then composite the frame + captions into the recording canvas
  useFrame((state) => {
    state.gl.render(state.scene, state.camera);
    const c = ctx.current; if (!c) return;
    const W = c.canvas.width, H = c.canvas.height, k = H / 720;
    c.drawImage(state.gl.domElement, 0, 0, W, H);
    const s = useStore.getState();
    const stage = Math.min(STAGES.length - 1, Math.max(0, Math.floor(s.teardown)));
    const names = stageParts(stage).map((id) => getPart(id)).filter(Boolean).slice(0, 9);
    const top = H - (70 + names.length * 22) * k;
    c.fillStyle = 'rgba(11,21,20,.8)';
    c.fillRect(24 * k, top, 500 * k, (50 + names.length * 22) * k);
    c.fillStyle = '#d6ee94'; c.font = `700 ${20 * k}px Inter, Segoe UI, sans-serif`;
    c.fillText(`${stage + 1}/${STAGES.length} · ${STAGES[stage].en} · ${STAGES[stage].de}`, 40 * k, top + 30 * k);
    c.fillStyle = '#e9efed'; c.font = `500 ${16 * k}px Inter, Segoe UI, sans-serif`;
    names.forEach((p, i) => c.fillText(`${p!.nameEn}  ·  ${p!.nameDe}`, 40 * k, top + (56 + i * 22) * k));
    c.fillStyle = 'rgba(233,239,237,.8)'; c.font = `700 ${15 * k}px Inter, Segoe UI, sans-serif`;
    c.fillText('MARSA · Auto Anatomy 3D', W - 230 * k, 36 * k);
    // stop shortly after the teardown has finished
    if (!s.tdPlaying && s.teardown >= STAGES.length) {
      ended.current += 1;
      if (ended.current > 90) { rec.current?.state !== 'inactive' && rec.current?.stop(); useStore.setState({ recording: false }); }
    }
  }, 1);
  return null;
}
