"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { carrierPlate, ringGear, spurGear } from "./gear-geometry";

// Ring = sun + 2 x planet, and (sun + ring) / 3 is a whole number, so three planets mesh.
export const SUN = 24;
export const PLANET = 18;
export const RING = 60;
export const RATIO = 1 + RING / SUN;

const MODULE = 0.07;
const ORBIT = (MODULE * (SUN + PLANET)) / 2;
const TAU = Math.PI * 2;

export interface GearboxControls {
  explode: number; // 0 assembled, 1 fully apart
  dragX: number;
  dragY: number;
}

function Part({ geometry, color }: { geometry: THREE.BufferGeometry; color: string }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 35), [geometry]);
  useEffect(() => () => {
    geometry.dispose();
    edges.dispose();
  }, [geometry, edges]);
  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.4} polygonOffset polygonOffsetFactor={1} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#14181f" transparent opacity={0.55} />
      </lineSegments>
    </>
  );
}

function Gearbox({ controls, spin }: { controls: React.RefObject<GearboxControls>; spin: boolean }) {
  const root = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  const carrier = useRef<THREE.Group>(null);
  const planets = useRef<(THREE.Group | null)[]>([]);
  const angle = useRef(0);
  const spread = useRef(0);
  const width = useThree((s) => s.viewport.width);

  const parts = useMemo(
    () => ({
      sun: spurGear(SUN, MODULE, 0.42, 0.2),
      planet: spurGear(PLANET, MODULE, 0.38, 0.18),
      ring: ringGear(RING, MODULE, 0.42, (MODULE * RING) / 2 + 0.34),
      carrier: carrierPlate(ORBIT, 0.14),
      shaft: new THREE.CylinderGeometry(0.19, 0.19, 1.3, 32).rotateX(Math.PI / 2),
      pin: new THREE.CylinderGeometry(0.17, 0.17, 0.62, 32).rotateX(Math.PI / 2),
    }),
    []
  );
  const planetGeometries = useMemo(() => [0, 1, 2].map(() => parts.planet.clone()), [parts]);
  const pinGeometries = useMemo(() => [0, 1, 2].map(() => parts.pin.clone()), [parts]);

  useFrame((_, delta) => {
    const { explode, dragX, dragY } = controls.current;
    const ease = 1 - Math.exp(-6 * Math.min(delta, 0.1));
    if (spin) angle.current += Math.min(delta, 0.1) * 0.7;
    spread.current += (explode - spread.current) * (spin ? ease : 1);
    const e = spread.current;

    // Ring fixed, sun driving, carrier output
    const sunAngle = angle.current;
    const carrierAngle = sunAngle / RATIO;

    sun.current!.rotation.z = sunAngle;
    sun.current!.position.z = e * 1.7;
    carrier.current!.rotation.z = carrierAngle;
    carrier.current!.position.z = -0.34 - e * 1.5;
    ring.current!.position.z = -e * 0.55;

    planets.current.forEach((planet, i) => {
      if (!planet) return;
      const theta = (i * TAU) / 3 + carrierAngle;
      const radius = ORBIT * (1 + e * 0.35);
      planet.position.set(radius * Math.cos(theta), radius * Math.sin(theta), e * 0.7);
      // Keeps a tooth gap facing each sun tooth as both move
      planet.rotation.z = theta + Math.PI - (Math.PI - SUN * (theta - sunAngle)) / PLANET;
    });

    const group = root.current!;
    group.rotation.y += (-0.5 - e * 0.35 + dragX - group.rotation.y) * (spin ? ease : 1);
    group.rotation.x += (-0.28 + dragY - group.rotation.x) * (spin ? ease : 1);
    group.scale.setScalar(Math.min(1, width / 5.4) * (1 - e * 0.12));
  });

  return (
    <group ref={root}>
      <group ref={ring}>
        <Part geometry={parts.ring} color="#8d97a3" />
      </group>
      <group ref={sun}>
        <Part geometry={parts.sun} color="#2a47b8" />
        <Part geometry={parts.shaft} color="#c3c9cf" />
      </group>
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(g) => void (planets.current[i] = g)}>
          <Part geometry={planetGeometries[i]} color="#c9ced4" />
        </group>
      ))}
      <group ref={carrier}>
        <Part geometry={parts.carrier} color="#4a525d" />
        {[0, 1, 2].map((i) => (
          <group key={i} position={[ORBIT * Math.cos((i * TAU) / 3), ORBIT * Math.sin((i * TAU) / 3), 0.34]}>
            <Part geometry={pinGeometries[i]} color="#4a525d" />
          </group>
        ))}
      </group>
    </group>
  );
}

/** Redraws once when the explode value or drag changes while motion is off. */
function Invalidator({ version }: { version: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [version, invalidate]);
  return null;
}

export default function GearboxScene({
  controls,
  spin,
  visible,
  version,
}: {
  controls: React.RefObject<GearboxControls>;
  spin: boolean;
  visible: boolean;
  version: number;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 9], fov: 34 }}
      frameloop={!visible ? "never" : spin ? "always" : "demand"}
    >
      <hemisphereLight args={["#ffffff", "#6b7280", 1.6]} />
      <directionalLight position={[3, 4, 6]} intensity={2.2} />
      <directionalLight position={[-5, -2, 3]} intensity={0.8} />
      <Gearbox controls={controls} spin={spin} />
      <Invalidator version={version} />
    </Canvas>
  );
}
