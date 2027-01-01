"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { buildGearbox, ORBIT, PLANET, RING, RING_OUTER, SUN } from "./gearbox-parts";
import { KeyLight, Stage, Turntable, type Drag, type ModelProps } from "./stage";

const TAU = Math.PI * 2;
const { damp, smoothstep } = THREE.MathUtils;

/** The member that is held still. The other two are the input and the output. */
export type Held = "ring" | "carrier" | "sun";

// Turning speeds [sun, carrier] in radians per second; the ring follows from the tooth counts
const speeds: Record<Held, [number, number]> = {
  ring: [0.66, (0.66 * SUN) / (SUN + RING)],
  carrier: [0.66, 0],
  sun: [0, 0.3],
};

interface GearboxProps extends ModelProps {
  progress: MotionValue<number>; // 0 assembled, 1 apart
  labels: React.RefObject<(HTMLElement | null)[]>; // sun, planets, ring, carrier, cover
  held: Held;
}

function Assembly({ progress, labels, animate, held, drag }: GearboxProps & { drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const pose = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const bolts = useRef<THREE.Mesh>(null);
  const carrier = useRef<THREE.Mesh>(null);
  const bearing = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Mesh>(null);
  const planets = useRef<(THREE.Mesh | null)[]>([]);
  const axis = useRef<THREE.LineSegments>(null);
  const turn = useRef({ sun: 0, carrier: 0, sunSpeed: 0, carrierSpeed: 0 });
  const point = useMemo(() => new THREE.Vector3(), []);

  const parts = useMemo(buildGearbox, []);
  const centreline = useMemo(() => {
    // Long dash, short dash: how a drawing marks an axis
    const z: number[] = [];
    for (let at = -6.2; at < 4.7; at += 0.62) z.push(at, at + 0.38, at + 0.46, at + 0.54);
    return new THREE.BufferGeometry().setFromPoints(z.map((v) => new THREE.Vector3(0, 0, v)));
  }, []);

  useEffect(
    () => () => {
      const { bearing: race, metal, ...rest } = parts;
      [...Object.values(race), ...Object.values(rest), centreline, metal].forEach((item) => item.dispose());
    },
    [parts, centreline]
  );

  useFrame(({ camera, size, viewport }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const e = progress.get(); // scrolling is already eased, so follow it exactly

    // Speeds ease, so changing the held part never makes the gears jump
    const t = turn.current;
    const [sunSpeed, carrierSpeed] = animate ? speeds[held] : [0, 0];
    t.sunSpeed = damp(t.sunSpeed, sunSpeed, 2.2, delta);
    t.carrierSpeed = damp(t.carrierSpeed, carrierSpeed, 2.2, delta);
    t.sun += t.sunSpeed * delta;
    t.carrier += t.carrierSpeed * delta;
    // Willis equation: sun x Zs + ring x Zr = carrier x (Zs + Zr)
    const ringAngle = (t.carrier * (SUN + RING) - t.sun * SUN) / RING;

    // Parts leave from the front, one after another, as they would on a bench
    const leave = (from: number, to: number) => smoothstep(e, from, to);
    const sunZ = leave(0, 0.8) * 3.2;
    const planetZ = leave(0.1, 0.9) * 1.85;
    const ringZ = leave(0.15, 0.95) * -0.25;
    const carrierZ = -0.4 - leave(0.2, 0.95) * 1.45;
    const bearingZ = -1.12 - leave(0.25, 1) * 2.2;
    const coverZ = -leave(0.25, 1) * 3.3;

    sun.current!.rotation.z = t.sun;
    sun.current!.position.z = sunZ;
    planets.current.forEach((planet, i) => {
      const theta = (i * TAU) / 3 + t.carrier;
      planet!.position.set(ORBIT * Math.cos(theta), ORBIT * Math.sin(theta), planetZ);
      // Keeps a planet tooth space facing each sun tooth as both turn
      planet!.rotation.z = theta + Math.PI - (Math.PI - SUN * (theta - t.sun)) / PLANET;
    });
    ring.current!.rotation.z = bolts.current!.rotation.z = cover.current!.rotation.z = ringAngle;
    ring.current!.position.z = ringZ;
    bolts.current!.position.z = 0.25 + ringZ + leave(0.05, 0.85) * 0.78;
    carrier.current!.rotation.z = t.carrier;
    carrier.current!.position.z = carrierZ;
    const [inner, balls, outer] = bearing.current!.children;
    bearing.current!.position.z = bearingZ;
    inner.rotation.z = t.carrier;
    balls.rotation.z = ringAngle + (t.carrier - ringAngle) * 0.42;
    outer.rotation.z = ringAngle;
    cover.current!.position.z = coverZ;
    (axis.current!.material as THREE.LineBasicMaterial).opacity = smoothstep(e, 0.45, 0.9) * 0.55;

    pose.current!.rotation.set(0.3 + e * 0.04, -0.5 - e * 0.52, 0);

    // Right of the text on wide screens, above it on tall ones. The poster in intro.tsx matches this.
    const wide = size.width / size.height >= 1.2; // matches the `side` breakpoint
    const header = (64 / size.height) * viewport.height;
    const above = viewport.height * 0.42 - header; // free height over the text on tall screens
    const scale = wide
      ? Math.min(viewport.width * 0.088, (viewport.height - header) * 0.16)
      : Math.min(viewport.width * 0.17, above * 0.205);
    place.current!.scale.setScalar(scale * (1 - e * (wide ? 0.36 : 0.42)));
    place.current!.position.set(
      wide ? viewport.width * (0.235 - e * 0.012) : 0,
      wide ? -header / 2 : viewport.height / 2 - header - above * (0.56 + e * 0.04),
      0
    );

    // Pin each HTML label to the top or bottom edge of its part. A label with `over` hangs higher,
    // clear of whatever is behind, on a longer leader line.
    const anchors: { at: [number, number, number]; over?: [number, number, number] }[] = [
      { at: [0, -0.95, sunZ] },
      { at: [-0.4, 2.1, planetZ] },
      { at: [0, -RING_OUTER - 0.06, ringZ] },
      { at: [0.1, 1.6, carrierZ], over: [0, RING_OUTER + 0.1, coverZ - 0.5] },
      { at: [0, -RING_OUTER - 0.06, coverZ - 0.5] },
    ];
    const opacity = String(smoothstep(e, 0.8, 0.98));
    if (opacity === "0" && labels.current[0]?.style.opacity === "0") return;
    const project = (at: [number, number, number]) => {
      pose.current!.localToWorld(point.set(...at)).project(camera);
      return [((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height];
    };
    anchors.forEach(({ at, over }, i) => {
      const label = labels.current[i];
      if (!label) return;
      const [x, y] = project(at);
      label.style.opacity = opacity;
      label.style.transform = `translate(${x}px, ${y}px)`;
      if (over) label.style.setProperty("--leader", `${Math.max(y - project(over)[1], 20)}px`);
    });
  });

  const part = { material: parts.metal, castShadow: true, receiveShadow: true };
  return (
    <group ref={place}>
      <KeyLight intensity={2.6} castShadow />
      <Turntable drag={drag} lean={animate ? 0.07 : 0}>
        <group ref={pose}>
          <mesh ref={sun} geometry={parts.sun} {...part} />
          {[0, 1, 2].map((i) => (
            <mesh key={i} ref={(mesh) => void (planets.current[i] = mesh)} geometry={parts.planet} {...part} />
          ))}
          <mesh ref={ring} geometry={parts.ring} {...part} />
          <mesh ref={bolts} geometry={parts.bolts} {...part} />
          <mesh ref={carrier} geometry={parts.carrier} {...part} />
          <group ref={bearing}>
            <mesh geometry={parts.bearing.inner} {...part} />
            <mesh geometry={parts.bearing.balls} {...part} />
            <mesh geometry={parts.bearing.outer} {...part} />
          </group>
          <mesh ref={cover} geometry={parts.housing} {...part} />
          <lineSegments ref={axis} geometry={centreline}>
            <lineBasicMaterial color="#1d3bb3" transparent opacity={0} />
          </lineSegments>
        </group>
      </Turntable>
    </group>
  );
}

export default function Gearbox(props: GearboxProps) {
  return (
    <Stage mood="day" shadows onReady={props.onReady} onLost={props.onLost}>
      {(drag) => <Assembly {...props} drag={drag} />}
    </Stage>
  );
}
