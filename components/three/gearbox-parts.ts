import * as THREE from "three";
import { bevel, circle, metal, Solid, TAU, type Point } from "./solids";

// Ring = sun + 2 x planet, and (sun + ring) / 3 is whole, so three planets fit evenly.
export const SUN = 24;
export const PLANET = 18;
export const RING = 60;

const MODULE = 0.07;
const PRESSURE_ANGLE = (20 * Math.PI) / 180;
export const ORBIT = (MODULE * (SUN + PLANET)) / 2;
export const RING_OUTER = 2.62;
const BOLT_CIRCLE = 2.405;
const BOLTS = 12;

const STEEL = { color: "#c3c9ce", finish: 0.3 };
const GROUND = { color: "#dfe3e6", finish: 0.16 };
const BLUED = { color: "#2a4df0", finish: 0.27 };
const BRONZE = { color: "#bd9468", finish: 0.26 };
const OXIDE = { color: "#596169", finish: 0.36 };
const CAST = { color: "#8b9399", finish: 0.5 };
const DARK = { color: "#0c0e10", finish: 0.7 };

const involute = (angle: number) => Math.tan(angle) - angle;
const around = (count: number, each: (angle: number, i: number) => void) => {
  for (let i = 0; i < count; i++) each((i / count) * TAU, i);
};
const moved = (x: number, y: number, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z);

/**
 * Outline of an involute gear. Tooth 0 is centred on the +X axis.
 * `backlash` narrows each tooth (negative widens it, for cutting tooth spaces).
 */
export function gearOutline(teeth: number, inner: number, outer: number, backlash: number, turn = 0): Point[] {
  const pitchRadius = (MODULE * teeth) / 2;
  const baseRadius = pitchRadius * Math.cos(PRESSURE_ANGLE);

  // Half the tooth's angular width at radius r
  const halfWidth = (r: number) => {
    const atPitch = Math.PI / (2 * teeth) + involute(PRESSURE_ANGLE) - backlash / pitchRadius;
    return r <= baseRadius ? atPitch : atPitch - involute(Math.acos(baseRadius / r));
  };

  const start = Math.max(inner + 0.012, baseRadius);
  const flank = [inner, ...Array.from({ length: 6 }, (_, i) => start + ((outer - start) * i) / 5)];
  const points: Point[] = [];
  const add = (r: number, a: number) => points.push([r * Math.cos(a + turn), r * Math.sin(a + turn)]);
  around(teeth, (centre) => {
    flank.forEach((r) => add(r, centre - halfWidth(r)));
    add(outer, centre);
    [...flank].reverse().forEach((r) => add(r, centre + halfWidth(r)));
    add(inner, centre + Math.PI / teeth);
  });
  return points;
}

/** Darkens the bottom of the tooth spaces. */
const rootShade = (root: number, tip: number) => (x: number, y: number) =>
  THREE.MathUtils.clamp(0.35 + (0.65 * (Math.hypot(x, y) - root)) / (tip - root), 0.35, 1);

function spurGear(solid: Solid, teeth: number, depth: number, rim: number, look: typeof STEEL) {
  const pitch = (MODULE * teeth) / 2;
  const root = pitch - 1.25 * MODULE;
  const tip = pitch + MODULE;
  const shade = rootShade(root, tip);
  return solid.prism(gearOutline(teeth, root, tip, 0.004), [circle(rim, 0, 0, 72)], {
    ...look,
    depth,
    flank: true,
    chamfer: 0.016,
    shade: (x, y) => (Math.hypot(x, y) < root - 0.02 ? 1 : shade(x, y)),
  });
}

/** Sun gear on its input shaft, with a splined end. */
function sunGear() {
  const solid = new Solid();
  spurGear(solid, SUN, 0.5, 0.61, BLUED);
  const holes: Point[][] = [];
  around(6, (a) => holes.push(circle(0.088, 0.46 * Math.cos(a), 0.46 * Math.sin(a), 24)));
  solid.prism(circle(0.615, 0, 0, 72), [...holes, circle(0.29)], { ...BLUED, depth: 0.2 });
  solid.turn(
    bevel([[0, -0.5], [0.2, -0.5], [0.2, -0.3], [0.325, -0.3], [0.325, 0.3], [0.235, 0.3], [0.235, 0.52], [0.2, 0.52], [0.2, 1.02], [0.15, 1.02], [0.15, 1.56], [0, 1.56]], 0.016),
    GROUND
  );
  const spline: Point[] = [];
  around(14, (a) => {
    for (const [r, offset] of [[0.15, -0.13], [0.192, -0.085], [0.192, 0.085], [0.15, 0.13]]) {
      spline.push([r * Math.cos(a + offset), r * Math.sin(a + offset)]);
    }
  });
  return solid.prism(spline, [], { ...STEEL, depth: 0.46, at: 1.28, chamfer: 0.01, flank: true }).build();
}

/** Planet gear with a bronze bush and the snap ring that holds it on its pin. */
function planetGear() {
  const solid = new Solid();
  spurGear(solid, PLANET, 0.46, 0.445, STEEL);
  solid.prism(circle(0.45, 0, 0, 64), [circle(0.33)], { ...STEEL, depth: 0.28 });
  solid.prism(circle(0.345, 0, 0, 64), [circle(0.27)], { ...STEEL, depth: 0.5 });
  solid.prism(circle(0.28, 0, 0, 64), [circle(0.2)], { ...BRONZE, depth: 0.55 });
  const clip: Point[] = [];
  for (let i = 0; i <= 40; i++) clip.push([0.252 * Math.cos(0.3 + (i / 40) * (TAU - 0.6)), 0.252 * Math.sin(0.3 + (i / 40) * (TAU - 0.6))]);
  for (let i = 40; i >= 0; i--) clip.push([0.188 * Math.cos(0.3 + (i / 40) * (TAU - 0.6)), 0.188 * Math.sin(0.3 + (i / 40) * (TAU - 0.6))]);
  return solid.prism(clip, [], { ...OXIDE, depth: 0.03, at: 0.295, chamfer: 0.005 }).build();
}

/** Internal gear. Its tooth spaces have the shape of an external gear's teeth. */
function ringGear() {
  const pitch = (MODULE * RING) / 2;
  // Turned by half a pitch so a tooth, not a space, sits on +X
  const cut = gearOutline(RING, pitch - MODULE, pitch + 1.25 * MODULE, -0.004, Math.PI / RING);
  const holes: Point[][] = [];
  around(BOLTS, (a) => holes.push(circle(0.066, BOLT_CIRCLE * Math.cos(a), BOLT_CIRCLE * Math.sin(a), 20)));
  const shade = (x: number, y: number) => {
    const r = Math.hypot(x, y);
    return r > pitch + 1.3 * MODULE ? 1 : THREE.MathUtils.clamp(1 - (0.65 * (r - pitch + MODULE)) / (2.25 * MODULE), 0.35, 1);
  };
  const solid = new Solid().prism(circle(RING_OUTER - 0.03, 0, 0, 160), [cut, ...holes], { ...STEEL, color: "#aab1b7", depth: 0.5, chamfer: 0.018, flank: true, shade });
  // Raised lands leave a groove round the outside
  for (const z of [-0.17, 0.17]) {
    solid.turn(bevel([[RING_OUTER - 0.06, z - 0.075], [RING_OUTER, z - 0.075], [RING_OUTER, z + 0.075], [RING_OUTER - 0.06, z + 0.075]], 0.012), { ...STEEL, color: "#aab1b7", segments: 160 });
  }
  return solid.build();
}

/** Socket-head cap screws round the flange. */
function bolts() {
  const solid = new Solid();
  around(BOLTS, (a, i) => {
    const turn = moved(BOLT_CIRCLE * Math.cos(a), BOLT_CIRCLE * Math.sin(a)).multiply(new THREE.Matrix4().makeRotationZ(i * 1.7));
    solid.place(turn, () => {
      solid.prism(circle(0.105, 0, 0, 32), [circle(0.056, 0, 0, 6)], { ...OXIDE, depth: 0.12, at: 0.06, chamfer: 0.012 });
      solid.turn([[0.06, 0.035], [0, 0.035]], { ...DARK, segments: 6 });
      solid.turn(bevel([[0, -0.72], [0.056, -0.72], [0.056, 0.01]], 0.014), { ...OXIDE, segments: 20 });
    });
  });
  return solid.build();
}

/** Three-lobed planet carrier with its pins and the keyed output shaft. */
function carrier() {
  const outline = Array.from({ length: 180 }, (_, i): Point => {
    const a = (i / 180) * TAU;
    const r = ORBIT * (0.93 + 0.33 * Math.cos(3 * a));
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const windows: Point[][] = [];
  around(3, (a) => {
    windows.push(circle(0.13, 0.68 * Math.cos(a + Math.PI / 3), 0.68 * Math.sin(a + Math.PI / 3), 28));
    for (const side of [-0.28, 0.28]) windows.push(circle(0.075, 1.0 * Math.cos(a + side), 1.0 * Math.sin(a + side), 24));
  });
  const solid = new Solid().prism(outline, [circle(0.27, 0, 0, 40), ...windows], { ...OXIDE, finish: 0.34, depth: 0.2, chamfer: 0.02 });
  around(3, (a) =>
    solid.place(moved(ORBIT * Math.cos(a), ORBIT * Math.sin(a)), () => {
      solid.turn(bevel([[0.3, 0.09], [0.3, 0.115], [0.198, 0.115], [0.198, 0.71], [0, 0.71]], 0.014), { ...GROUND, segments: 40 });
    })
  );
  solid.turn(
    bevel([[0, -1.75], [0.25, -1.75], [0.25, -0.86], [0.335, -0.86], [0.335, -0.4], [0.47, -0.4], [0.47, -0.09], [0.27, -0.09]], 0.018),
    { ...STEEL, finish: 0.22 }
  );
  solid.place(new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0.25, -1.35), () =>
    solid.prism(keyOutline(0.1, 0.5), [], { ...BRONZE, depth: 0.1, chamfer: 0.01 })
  );
  return solid.build();
}

const keyOutline = (width: number, length: number): Point[] =>
  [1, -1].flatMap((side) =>
    Array.from({ length: 9 }, (_, i): Point => {
      const a = (i / 8) * Math.PI + (side > 0 ? 0 : Math.PI);
      return [(width / 2) * Math.cos(a), side * (length / 2 - width / 2) + (width / 2) * Math.sin(a)];
    })
  );

/** Deep-groove ball bearing: [what turns with the shaft, the outer race]. */
function bearing() {
  const middle = 0.53;
  const ball = 0.092;
  const groove = (edge: number, out: number): Point[] =>
    Array.from({ length: 9 }, (_, i): Point => {
      const z = -0.07 + (i / 8) * 0.14;
      return [edge + out * (Math.sqrt(0.1 ** 2 - z ** 2) - Math.sqrt(0.1 ** 2 - 0.07 ** 2)), z];
    });
  const inner = new Solid().turn(
    bevel([[0.335, -0.14], [0.465, -0.14], ...groove(0.465, -1), [0.465, 0.14], [0.335, 0.14]], 0.012, true),
    { ...GROUND, closed: true }
  );
  const outer = new Solid().turn(
    bevel([[0.595, -0.14], [0.735, -0.14], [0.735, 0.14], [0.595, 0.14], ...groove(0.595, 1).reverse()], 0.012, true),
    { ...GROUND, closed: true }
  );
  const balls = new Solid();
  around(9, (a) => balls.ball(middle * Math.cos(a), middle * Math.sin(a), 0, ball, { color: "#f2f4f5", finish: 0.06 }));
  for (const z of [-0.055, 0.055]) balls.prism(circle(0.56, 0, 0, 64), [circle(0.5, 0, 0, 64)], { ...BRONZE, depth: 0.03, at: z, chamfer: 0.005 });
  return { inner: inner.build(), outer: outer.build(), balls: balls.build() };
}

/** Cast rear cover with a machined flange, a bearing seat and stiffening ribs. */
function housing() {
  const solid = new Solid().turn(
    bevel(
      [[0.74, -1.42], [1.0, -1.42], [1.0, -1.2], [2.02, -1.1], [2.3, -0.85], [2.3, -0.52], [RING_OUTER, -0.5], [RING_OUTER, -0.26], [2.16, -0.26], [2.16, -0.78], [1.94, -0.96], [0.94, -1.06], [0.94, -0.98], [0.74, -0.98]],
      0.022,
      true
    ),
    { ...CAST, closed: true, segments: 128 }
  );
  solid.turn([[RING_OUTER - 0.02, -0.256], [2.18, -0.256]], { ...STEEL, segments: 128 });
  around(BOLTS, (a) =>
    solid.place(moved(BOLT_CIRCLE * Math.cos(a), BOLT_CIRCLE * Math.sin(a), -0.252), () => solid.turn([[0.066, 0], [0, 0]], { ...DARK, segments: 20 }))
  );
  around(8, (a) => {
    const rib: Point[] = [[0.98, -1.18], [0.98, -1.4], [1.25, -1.36], [2.28, -0.95], [2.28, -0.8], [2.0, -1.08]];
    // The rib's profile lies in the radius-Z plane
    const upright = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    solid.place(upright, () => solid.prism(rib, [], { ...CAST, depth: 0.1, chamfer: 0.02 }));
  });
  return solid.build();
}

export function buildGearbox() {
  return {
    sun: sunGear(),
    planet: planetGear(),
    ring: ringGear(),
    bolts: bolts(),
    carrier: carrier(),
    bearing: bearing(),
    housing: housing(),
    metal: metal(),
  };
}
