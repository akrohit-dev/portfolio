"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Stage, Turntable, type Drag } from "./stage";

const WIRE = 0.085; // wire radius
const LENGTH = 9;
const STEPS = 150;
const SIDES = 8;
const TAU = Math.PI * 2;

/**
 * Seven strands of seven wires. Strands twist one way and their wires the other,
 * as in a regular-lay rope. `open` fans out the right-hand end.
 */
function ropePositions(open: boolean) {
  const positions: number[] = [];
  const centre = new THREE.Vector3();
  const next = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  const wireAt = (strand: number, wire: number, t: number, out: THREE.Vector3) => {
    const flare = open ? THREE.MathUtils.smoothstep(t, 0.42, 1) ** 1.6 : 0;
    const x = (t - 0.5) * LENGTH;
    const strandAngle = (strand * TAU) / 6 + (x / 4.4) * TAU;
    const wireAngle = (wire * TAU) / 6 - (x / 1.9) * TAU;
    const strandRadius = strand === 6 ? 0 : 6 * WIRE + flare * 1.15;
    const wireRadius = wire === 6 ? 0 : 2 * WIRE * (1 + flare * 0.9);
    return out.set(
      x - flare * (strand === 6 ? 0 : 0.5),
      strandRadius * Math.cos(strandAngle) + wireRadius * Math.cos(wireAngle),
      strandRadius * Math.sin(strandAngle) + wireRadius * Math.sin(wireAngle)
    );
  };

  for (let strand = 0; strand < 7; strand++) {
    for (let wire = 0; wire < 7; wire++) {
      for (let i = 0; i <= STEPS; i++) {
        wireAt(strand, wire, i / STEPS, centre);
        wireAt(strand, wire, i / STEPS + 0.001, next);
        tangent.subVectors(next, centre).normalize();
        normal.set(0, 1, 0).addScaledVector(tangent, -tangent.y).normalize();
        binormal.crossVectors(tangent, normal);
        for (let j = 0; j <= SIDES; j++) {
          // The last ring collapses to the centre, closing the cut end
          const a = (j / SIDES) * TAU;
          const y = Math.cos(a) * WIRE;
          const z = Math.sin(a) * WIRE;
          positions.push(
            centre.x + normal.x * y + binormal.x * z,
            centre.y + normal.y * y + binormal.y * z,
            centre.z + normal.z * y + binormal.z * z
          );
        }
      }
      for (let j = 0; j <= SIDES; j++) positions.push(centre.x + 0.02, centre.y, centre.z);
    }
  }
  return positions;
}

function ropeIndex() {
  const index: number[] = [];
  const row = SIDES + 1;
  for (let wire = 0; wire < 49; wire++) {
    const base = wire * (STEPS + 2) * row;
    for (let i = 0; i <= STEPS; i++) {
      for (let j = 0; j < SIDES; j++) {
        const a = base + i * row + j;
        index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
      }
    }
  }
  return index;
}

function buildRope() {
  const shape = (open: boolean) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(ropePositions(open), 3));
    g.setIndex(ropeIndex());
    g.computeVertexNormals();
    return g;
  };
  const rope = shape(false);
  const opened = shape(true);
  rope.morphAttributes.position = [opened.getAttribute("position")];
  rope.morphAttributes.normal = [opened.getAttribute("normal")];
  return rope;
}

function Rope({ open, animate, drag }: { open: number; animate: boolean; drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(buildRope, []);

  useFrame(({ viewport }, delta) => {
    const m = mesh.current!;
    if (animate) m.rotation.x += Math.min(delta, 0.1) * 0.18;
    m.morphTargetInfluences![0] = THREE.MathUtils.damp(m.morphTargetInfluences![0], open, 5, delta);
    place.current!.scale.setScalar(Math.min(viewport.width / 7.6, 1.05));
  });

  return (
    <group ref={place}>
      <Turntable drag={drag}>
        <group rotation={[0, -0.45, 0.4]} position={[-1.35, -0.5, 0]}>
          <mesh ref={mesh} geometry={geometry} morphTargetInfluences={[0]} frustumCulled={false}>
            <meshStandardMaterial color="#8b949b" metalness={1} roughness={0.27} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Turntable>
    </group>
  );
}

export default function WireRope({ open, animate }: { open: number; animate: boolean }) {
  return (
    <Stage className="h-full w-full [mask-image:linear-gradient(to_right,transparent,black_30%)]" label="3D model of a steel wire rope made of seven twisted strands">
      {(drag) => <Rope open={open} animate={animate} drag={drag} />}
    </Stage>
  );
}
