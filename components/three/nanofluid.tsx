"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Stage, Turntable, type Drag } from "./stage";

const RADIUS = 1.25;
const HEIGHT = 2.7;
const COUNT = 420;
const SPEED = 0.42;
const HOT = new THREE.Color("#ff5a1f");
const COOL = new THREE.Color("#8fa6ff");

function Particles({ animate }: { animate: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(
    () =>
      Array.from({ length: COUNT }, () => {
        const r = RADIUS * 0.94 * Math.sqrt(Math.random());
        const a = Math.random() * Math.PI * 2;
        return {
          x: r * Math.cos(a),
          z: r * Math.sin(a),
          y: Math.random() * HEIGHT,
          size: 0.022 + Math.random() * 0.03,
          heat: Math.random() * 0.5,
        };
      }),
    []
  );
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  const color = useMemo(() => new THREE.Color(), []);

  // Colours must exist before the shaders are compiled, or they would compile again on first view
  useLayoutEffect(() => {
    for (let i = 0; i < COUNT; i++) mesh.current!.setColorAt(i, COOL);
  }, []);

  useFrame((_, rawDelta) => {
    const dt = animate ? Math.min(rawDelta, 0.05) : 0;
    const jitter = () => (Math.random() - 0.5) * Math.sqrt(dt) * 0.09; // Brownian motion
    particles.forEach((p, i) => {
      // One convection cell: up the middle, down the walls (divergence-free)
      const r2 = (p.x * p.x + p.z * p.z) / (RADIUS * RADIUS);
      const phase = (Math.PI * p.y) / HEIGHT;
      const rise = SPEED * (1 - 2 * r2) * Math.sin(phase);
      const inward = ((-SPEED * Math.PI) / HEIGHT) * Math.cos(phase) * 0.5 * (1 - r2);
      p.x += p.x * inward * dt + jitter();
      p.z += p.z * inward * dt + jitter();
      p.y = THREE.MathUtils.clamp(p.y + rise * dt + jitter(), 0.05, HEIGHT - 0.05);
      const limit = (RADIUS * 0.95) / Math.max(Math.hypot(p.x, p.z), RADIUS * 0.95);
      p.x *= limit;
      p.z *= limit;
      // Picks up heat near the base and gives it off on the way round
      p.heat += ((p.y < 0.45 ? 1 : 0) - p.heat) * dt * (p.y < 0.45 ? 1.8 : 0.13);

      matrix.makeScale(p.size, p.size, p.size).setPosition(p.x, p.y - HEIGHT / 2, p.z);
      mesh.current!.setMatrixAt(i, matrix);
      mesh.current!.setColorAt(i, color.lerpColors(COOL, HOT, p.heat));
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
    mesh.current!.instanceColor!.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial roughness={0.45} />
    </instancedMesh>
  );
}

function Beaker({ animate, drag }: { animate: boolean; drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const marks = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 1; i <= 10; i++) {
      const y = -HEIGHT / 2 + (i * HEIGHT) / 11;
      const width = i % 5 === 0 ? 0.42 : 0.22;
      for (let k = 0; k < 8; k++) {
        for (const a of [(k * width) / 8, ((k + 1) * width) / 8]) {
          points.push(new THREE.Vector3((RADIUS + 0.07) * Math.sin(a), y, (RADIUS + 0.07) * Math.cos(a)));
        }
      }
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useFrame(({ viewport }, delta) => {
    if (animate) spin.current!.rotation.y += Math.min(delta, 0.1) * 0.08;
    place.current!.scale.setScalar(Math.min(viewport.width / 4, viewport.height / 4.6));
  });

  return (
    <group ref={place}>
      <Turntable drag={drag}>
        <group rotation={[0.24, 0, 0]}>
          <group ref={spin}>
            <Particles animate={animate} />
            <mesh renderOrder={1}>
              <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, 64]} />
              <meshStandardMaterial color="#5f7dff" transparent opacity={0.13} roughness={0.1} depthWrite={false} />
            </mesh>
            <lineSegments geometry={marks}>
              <lineBasicMaterial color="#eceff0" transparent opacity={0.75} />
            </lineSegments>
          </group>
          <mesh position={[0, 0.2, 0]} renderOrder={2}>
            <cylinderGeometry args={[RADIUS + 0.06, RADIUS + 0.06, HEIGHT + 0.4, 64, 1, true]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.1}
              roughness={0.04}
              metalness={0.6}
              side={THREE.DoubleSide}
              forceSinglePass
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, HEIGHT / 2 + 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[RADIUS + 0.07, 0.022, 12, 96]} />
            <meshStandardMaterial color="#dfe6ea" roughness={0.1} metalness={0.5} />
          </mesh>
          <mesh position={[0, -HEIGHT / 2 - 0.14, 0]}>
            <cylinderGeometry args={[RADIUS + 0.3, RADIUS + 0.36, 0.2, 80]} />
            <meshStandardMaterial color="#4a535b" metalness={0.95} roughness={0.35} />
          </mesh>
        </group>
      </Turntable>
    </group>
  );
}

export default function Nanofluid({ animate }: { animate: boolean }) {
  return (
    <Stage className="h-full w-full" label="3D illustration of alumina particles circulating in a beaker of warm fluid">
      {(drag) => <Beaker animate={animate} drag={drag} />}
    </Stage>
  );
}
