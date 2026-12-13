import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { chassis } from './models/Chassis';
import { crankSim } from './anim';
import { CAR, sim, step, usePhys, resetSim, startScenario } from './physics';

/** Steps the vehicle simulation and drives the 3D chassis/engine from its results. */
export function PhysicsController() {
  const n = useRef(0);
  useEffect(() => { crankSim.on = true; resetSim(); usePhys.setState({ snap: step(0) }); (window as any).__physics = { startScenario, sim }; return () => { crankSim.on = false; }; }, []);
  useFrame((_, delta) => {
    if (!useStore.getState().playing) return;
    const dt = Math.min(delta, 0.05);
    // sub-steps for a stable integration
    let out = sim.out;
    for (let i = 0; i < 4; i++) out = step(dt / 4);
    chassis.wheel = sim.wheel;
    chassis.shaft = sim.wheel * CAR.final;
    chassis.steer = 0; chassis.bump = [0, 0, 0, 0];
    crankSim.th = sim.crank;
    if (++n.current % 5 === 0 || (window as any).__film) usePhys.setState({ snap: out });
  });
  return null;
}
