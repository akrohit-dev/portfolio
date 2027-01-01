import * as THREE from "three";

const TAU = Math.PI * 2;
const PRESSURE_ANGLE = (20 * Math.PI) / 180;

const involute = (angle: number) => Math.tan(angle) - angle;

/**
 * Outline of an involute gear. Tooth 0 is centred on the +X axis.
 * `backlash` narrows each tooth (negative widens it, for cutting tooth spaces).
 */
function gearOutline(teeth: number, module: number, inner: number, outer: number, backlash: number) {
  const pitchRadius = (module * teeth) / 2;
  const baseRadius = pitchRadius * Math.cos(PRESSURE_ANGLE);

  // Half the tooth's angular width at radius r
  const halfWidth = (r: number) => {
    const atPitch = Math.PI / (2 * teeth) + involute(PRESSURE_ANGLE) - backlash / pitchRadius;
    return r <= baseRadius ? atPitch : atPitch - involute(Math.acos(baseRadius / r));
  };

  const start = Math.max(inner, baseRadius);
  const flank = [inner, ...Array.from({ length: 6 }, (_, i) => start + ((outer - start) * i) / 5)];
  const points: THREE.Vector2[] = [];
  const add = (r: number, a: number) => points.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));

  for (let i = 0; i < teeth; i++) {
    const centre = (i * TAU) / teeth;
    flank.forEach((r) => add(r, centre - halfWidth(r)));
    add(outer, centre);
    [...flank].reverse().forEach((r) => add(r, centre + halfWidth(r)));
    add(inner, centre + Math.PI / teeth);
  }
  return points;
}

// Plain points: small holes don't need the outline's curve resolution
const hole = (x: number, y: number, r: number) =>
  new THREE.Path(
    Array.from({ length: 28 }, (_, i) => {
      const a = (-i / 28) * TAU;
      return new THREE.Vector2(x + r * Math.cos(a), y + r * Math.sin(a));
    })
  );

function boltCircle(shape: THREE.Shape, count: number, radius: number, size: number) {
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) * TAU) / count;
    shape.holes.push(hole(radius * Math.cos(a), radius * Math.sin(a), size));
  }
}

function extrude(shape: THREE.Shape, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelOffset: -0.01,
    bevelThickness: 0.014,
    bevelSegments: 2,
    curveSegments: 64,
  });
  return geometry.translate(0, 0, -depth / 2);
}

export function spurGear(teeth: number, module: number, depth: number, bore: number, holes = 0) {
  const pitchRadius = (module * teeth) / 2;
  const root = pitchRadius - 1.25 * module;
  const shape = new THREE.Shape(gearOutline(teeth, module, root, pitchRadius + module, 0.004));
  shape.holes.push(hole(0, 0, bore));
  if (holes) boltCircle(shape, holes, (bore + root) / 2, (root - bore) * 0.26);
  return extrude(shape, depth);
}

/** Internal gear. Its tooth spaces have the shape of an external gear's teeth. */
export function ringGear(teeth: number, module: number, depth: number, outer: number) {
  const pitchRadius = (module * teeth) / 2;
  const cut = gearOutline(teeth, module, pitchRadius - module, pitchRadius + 1.25 * module, -0.004);
  // Turn by half a pitch so a tooth, not a space, sits on +X
  cut.forEach((p) => p.rotateAround(new THREE.Vector2(), Math.PI / teeth));
  const shape = new THREE.Shape().absarc(0, 0, outer, 0, TAU, false) as THREE.Shape;
  shape.holes.push(new THREE.Path(cut));
  boltCircle(shape, 12, (pitchRadius + 1.25 * module + outer) / 2, 0.075);
  return extrude(shape, depth);
}

/** Three-lobed planet carrier with an output bore. */
export function carrierPlate(orbit: number, depth: number) {
  const points = Array.from({ length: 180 }, (_, i) => {
    const a = (i / 180) * TAU;
    const r = orbit * (0.92 + 0.34 * Math.cos(3 * a));
    return new THREE.Vector2(r * Math.cos(a), r * Math.sin(a));
  });
  const shape = new THREE.Shape(points);
  shape.holes.push(hole(0, 0, 0.3));
  return extrude(shape, depth);
}
