import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useStore } from '../store';
import { computeTeardown, clearTeardown, STAGES, STAGE_SECONDS } from './teardown';

/** Drives the staged disassembly (car modules). */
export function TeardownController() {
  const tdMode = useStore((s) => s.tdMode);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!tdMode) { clearTeardown(); return; }
    // wait one tick so every part is mounted and has its world matrix
    const t = setTimeout(() => { computeTeardown(); invalidate(); }, 50);
    return () => clearTimeout(t);
  }, [tdMode]);
  useFrame((_, dt) => {
    const s = useStore.getState();
    if (!s.tdMode || !s.tdPlaying) return;
    const end = STAGES.length + 0.15;
    const next = Math.min(end, s.teardown + Math.min(dt, 0.05) / STAGE_SECONDS);
    useStore.setState({ teardown: next, tdPlaying: next < end });
  });
  return null;
}
