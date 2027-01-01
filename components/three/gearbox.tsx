"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { carrierPlate, ringGear, spurGear } from "./gear-geometry";
import { Stage, Turntable, type Drag } from "./stage";

// Ring = sun + 2 x planet, and (sun + ring) / 3 is whole, so three planets fit evenly.
const SUN = 24;
const PLANET = 18;
const RING = 60;
const RATIO = 1 + RING / SUN; // 3.5 : 1 with the ring held

const MODULE = 0.07;
const ORBIT = (MODULE * (SUN + PLANET)) / 2;
const RING_OUTER = 2.56;
const TAU = Math.PI * 2;

interface GearboxProps {
  progress: MotionValue<number>; // 0 assembled, 1 apart
  labels: React.RefObject<(HTMLElement | null)[]>; // sun, planets, ring, carrier
  animate: boolean;
}

/** Joins pieces that move together into one mesh, so each part is a single draw call. */
function join(...pieces: [THREE.BufferGeometry, string][]) {
  return mergeGeometries(
    pieces.map(([piece, color]) => {
      const geometry = piece.index ? piece.toNonIndexed() : piece;
      const { r, g, b } = new THREE.Color(color);
      const count = geometry.getAttribute("position").count;
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
      return geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    })
  );
}

function buildParts() {
  const cylinder = (radius: number, length: number, x: number, y: number, z: number) =>
    new THREE.CylinderGeometry(radius, radius, length, 40).rotateX(Math.PI / 2).translate(x, y, z);
  const pins = [0, 1, 2].map((i): [THREE.BufferGeometry, string] => {
    const a = (i * TAU) / 3;
    return [cylinder(0.155, 0.62, ORBIT * Math.cos(a), ORBIT * Math.sin(a), 0.36), "#b4bbc1"];
  });
  return {
    sun: join([spurGear(SUN, MODULE, 0.5, 0.17, 6), "#2647d8"], [cylinder(0.165, 1.5, 0, 0, 0.35), "#d7dbde"]),
    planet: join([spurGear(PLANET, MODULE, 0.46, 0.17), "#dfe3e6"]),
    ring: join([ringGear(RING, MODULE, 0.5, RING_OUTER), "#9aa3ab"]),
    carrier: join([carrierPlate(ORBIT, 0.16), "#59626b"], [cylinder(0.34, 0.7, 0, 0, -0.38), "#59626b"], ...pins),
    steel: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.32 }),
  };
}

function Assembly({ progress, labels, animate, drag }: GearboxProps & { drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const pose = useRef<THREE.Group>(null);
  const sun = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const carrier = useRef<THREE.Mesh>(null);
  const planets = useRef<(THREE.Mesh | null)[]>([]);
  const angle = useRef(0);
  const arrival = useRef(animate ? 0.8 : 0); // starts apart and assembles on load
  const point = useMemo(() => new THREE.Vector3(), []);

  const parts = useMemo(buildParts, []);

  useFrame(({ camera, size, viewport }, delta) => {
    if (animate) angle.current += Math.min(delta, 0.1) * 0.6;
    arrival.current = THREE.MathUtils.damp(arrival.current, 0, 3.5, Math.min(delta, 0.05));
    // Scrolling is already eased, so follow it exactly
    const e = Math.max(progress.get(), arrival.current);

    const sunAngle = angle.current;
    const carrierAngle = sunAngle / RATIO;
    sun.current!.rotation.z = sunAngle;
    carrier.current!.rotation.z = carrierAngle;
    planets.current.forEach((planet, i) => {
      const theta = (i * TAU) / 3 + carrierAngle;
      planet!.position.set(ORBIT * Math.cos(theta), ORBIT * Math.sin(theta), e * 1.35);
      // Keeps a planet tooth space facing each sun tooth as both turn
      planet!.rotation.z = theta + Math.PI - (Math.PI - SUN * (theta - sunAngle)) / PLANET;
    });

    sun.current!.position.z = e * 3.5;
    ring.current!.position.z = -e * 0.9;
    carrier.current!.position.z = -0.36 - e * 2.7;
    pose.current!.rotation.set(0.3 + e * 0.06, -0.5 - e * 0.5, 0);

    // Right of the text on wide screens, above it on tall ones
    const wide = size.width / size.height >= 1.2; // matches the `side` breakpoint
    const header = (64 / size.height) * viewport.height;
    const above = viewport.height * 0.42 - header; // free height over the text on tall screens
    const scale = wide
      ? Math.min(viewport.width * 0.088, (viewport.height - header) * 0.16)
      : Math.min(viewport.width * 0.17, above * 0.205);
    place.current!.scale.setScalar(scale * (1 - e * (wide ? 0.2 : 0.3)));
    place.current!.position.set(wide ? viewport.width * (0.235 + e * 0.02) : 0, wide ? -header / 2 : viewport.height / 2 - header - above * 0.6, 0);

    // Pin the HTML labels to the top or bottom edge of each part
    const anchors: [x: number, y: number, z: number][] = [
      [0, -0.95, sun.current!.position.z],
      [-0.5, 2, planets.current[0]!.position.z],
      [0, -RING_OUTER, ring.current!.position.z],
      [0.3, 2.05, carrier.current!.position.z],
    ];
    const opacity = String(THREE.MathUtils.smoothstep(e, 0.75, 0.97));
    if (opacity === "0" && labels.current[0]?.style.opacity === "0") return;
    anchors.forEach((anchor, i) => {
      const label = labels.current[i];
      if (!label) return;
      point.set(...anchor);
      pose.current!.localToWorld(point).project(camera);
      label.style.opacity = opacity;
      label.style.transform = `translate(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px)`;
    });
  });

  return (
    <group ref={place}>
      <Turntable drag={drag}>
        <group ref={pose}>
          <mesh ref={ring} geometry={parts.ring} material={parts.steel} />
          <mesh ref={sun} geometry={parts.sun} material={parts.steel} />
          <mesh ref={carrier} geometry={parts.carrier} material={parts.steel} />
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              ref={(mesh) => void (planets.current[i] = mesh)}
              geometry={parts.planet}
              material={parts.steel}
            />
          ))}
        </group>
      </Turntable>
    </group>
  );
}

export default function Gearbox(props: GearboxProps) {
  return (
    <Stage
      className="absolute inset-0"
      label="3D model of a planetary gearbox: a blue sun gear, three planet gears, a ring gear and a carrier"
    >
      {(drag) => <Assembly {...props} drag={drag} />}
    </Stage>
  );
}
