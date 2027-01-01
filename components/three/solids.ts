import * as THREE from "three";

/** Small modelling kit: chamfered prisms and turned parts with clean normals and brushed-metal tangents. */

export const TAU = Math.PI * 2;
export type Point = [x: number, y: number];

interface Look {
  color: string;
  finish: number; // roughness, 0 polished to 1 matt
}

const SMOOTH = Math.cos((32 * Math.PI) / 180); // gentler corners than this are shaded as curves

const unit = (x: number, y: number): Point => {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
};

const area = (points: Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0) / 2;

export const circle = (radius: number, x = 0, y = 0, segments = 32): Point[] =>
  Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * TAU;
    return [x + radius * Math.cos(a), y + radius * Math.sin(a)];
  });

export const roundedRect = (width: number, height: number, radius: number, steps = 8): Point[] =>
  [0, 1, 2, 3].flatMap((corner) => {
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius);
    const cy = (corner < 2 ? 1 : -1) * (height / 2 - radius);
    return Array.from({ length: steps + 1 }, (_, i): Point => {
      const a = ((corner + i / steps) * Math.PI) / 2;
      return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
    });
  });

/** Cuts a small flat across every sharp corner of a turned profile, so edges catch the light. */
export function bevel(profile: Point[], size: number, closed = false): Point[] {
  const n = profile.length;
  return profile.flatMap((p, i): Point[] => {
    if (!closed && (i === 0 || i === n - 1)) return [p];
    const before = profile[(i + n - 1) % n];
    const after = profile[(i + 1) % n];
    const a = unit(before[0] - p[0], before[1] - p[1]);
    const b = unit(after[0] - p[0], after[1] - p[1]);
    if (-(a[0] * b[0] + a[1] * b[1]) > SMOOTH) return [p];
    return [
      [p[0] + a[0] * size, p[1] + a[1] * size],
      [p[0] + b[0] * size, p[1] + b[1] * size],
    ];
  });
}

/** Collects any number of shapes into one geometry, so a whole part costs a single draw call. */
export class Solid {
  private position: number[] = [];
  private normal: number[] = [];
  private tangent: number[] = [];
  private color: number[] = [];
  private finish: number[] = [];
  private index: number[] = [];
  private matrix = new THREE.Matrix4();
  private rgb = new THREE.Color();
  private v = new THREE.Vector3();

  /** Shapes added inside `add` are moved by `matrix`. */
  place(matrix: THREE.Matrix4, add: () => void) {
    const outer = this.matrix;
    this.matrix = outer.clone().multiply(matrix);
    add();
    this.matrix = outer;
    return this;
  }

  private vertex(p: number[], n: number[], t: number[], look: Look, shade = 1) {
    this.position.push(...this.v.set(p[0], p[1], p[2]).applyMatrix4(this.matrix).toArray());
    this.normal.push(...this.v.set(n[0], n[1], n[2]).transformDirection(this.matrix).toArray());
    this.tangent.push(...this.v.set(t[0], t[1], t[2]).transformDirection(this.matrix).toArray(), 1);
    this.color.push(this.rgb.r * shade, this.rgb.g * shade, this.rgb.b * shade);
    this.finish.push(look.finish);
    return this.position.length / 3 - 1;
  }

  /**
   * Extrudes an outline with holes along Z, centred on z = `at`. `shade` darkens places light
   * cannot reach, such as tooth roots. `flank` brushes the walls along Z instead of round the part.
   */
  prism(
    outline: Point[],
    holes: Point[][],
    {
      depth,
      at = 0,
      chamfer = 0.014,
      shade = () => 1,
      flank = false,
      ...look
    }: Look & { depth: number; at?: number; chamfer?: number; shade?: (x: number, y: number) => number; flank?: boolean }
  ) {
    this.rgb.set(look.color);
    const contours = [area(outline) < 0 ? [...outline].reverse() : outline].concat(
      holes.map((h) => (area(h) > 0 ? [...h].reverse() : h))
    );
    const front = at + depth / 2;
    const back = at - depth / 2;

    const insets = contours.map((points) => {
      const n = points.length;
      const edges = points.map(([x, y], i) => unit(points[(i + 1) % n][1] - y, x - points[(i + 1) % n][0]));
      const corner = points.map((_, i) => {
        const a = edges[(i + n - 1) % n];
        const b = edges[i];
        const dot = a[0] * b[0] + a[1] * b[1];
        return { smooth: dot > SMOOTH, mean: unit(a[0] + b[0], a[1] + b[1]), mitre: 1 / Math.max(Math.sqrt((1 + dot) / 2), 0.5) };
      });
      const inset = points.map(([x, y], i): Point => {
        const { mean, mitre } = corner[i];
        return [x - mean[0] * mitre * chamfer, y - mean[1] * mitre * chamfer];
      });

      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const along = flank ? [0, 0, 1] : [-edges[i][1], edges[i][0], 0];
        const ends = [i, j].map((k) => ({
          p: points[k],
          q: inset[k],
          n: corner[k].smooth ? corner[k].mean : edges[i],
          s: shade(points[k][0], points[k][1]),
        }));
        const strip = (rows: { edge: "p" | "q"; z: number }[], tilt: number) => {
          const [a, b, c, d] = rows.flatMap(({ edge, z }) =>
            ends.map((e) => this.vertex([e[edge][0], e[edge][1], z], [e.n[0], e.n[1], tilt], along, look, e.s))
          );
          this.index.push(a, b, d, a, d, c);
        };
        strip([{ edge: "p", z: back + chamfer }, { edge: "p", z: front - chamfer }], 0);
        strip([{ edge: "p", z: front - chamfer }, { edge: "q", z: front }], 1);
        strip([{ edge: "q", z: back }, { edge: "p", z: back + chamfer }], -1);
      }
      return inset;
    });

    const flat = insets.map((c) => c.map(([x, y]) => new THREE.Vector2(x, y)));
    const faces = THREE.ShapeUtils.triangulateShape(flat[0], flat.slice(1));
    const all = flat.flat();
    for (const side of [1, -1]) {
      const ids = all.map(({ x, y }) =>
        this.vertex([x, y, side > 0 ? front : back], [0, 0, side], [-y, x || 1e-6, 0], look, 0.5 + 0.5 * shade(x, y))
      );
      for (const [a, b, c] of faces) {
        const up = (all[b].x - all[a].x) * (all[c].y - all[a].y) - (all[b].y - all[a].y) * (all[c].x - all[a].x) > 0;
        if (up === side > 0) this.index.push(ids[a], ids[b], ids[c]);
        else this.index.push(ids[a], ids[c], ids[b]);
      }
    }
    return this;
  }

  /** Turns a [radius, z] profile about Z. Listed so that the solid is on the left going up. */
  turn(profile: Point[], { segments = 64, closed = false, ...look }: Look & { segments?: number; closed?: boolean }) {
    this.rgb.set(look.color);
    const count = closed ? profile.length : profile.length - 1;
    const at = (i: number) => profile[(i + profile.length) % profile.length];
    const normals = Array.from({ length: count }, (_, i) => unit(at(i + 1)[1] - at(i)[1], at(i)[0] - at(i + 1)[0]));
    const blend = (a: Point, b?: Point): Point => (b && a[0] * b[0] + a[1] * b[1] > SMOOTH ? unit(a[0] + b[0], a[1] + b[1]) : a);

    for (let i = 0; i < count; i++) {
      const before = closed ? normals[(i + count - 1) % count] : normals[i - 1];
      const after = closed ? normals[(i + 1) % count] : normals[i + 1];
      const ends = [
        { p: at(i), n: blend(normals[i], before) },
        { p: at(i + 1), n: blend(normals[i], after) },
      ];
      let last: number[] = [];
      for (let s = 0; s <= segments; s++) {
        const cos = Math.cos((s / segments) * TAU);
        const sin = Math.sin((s / segments) * TAU);
        const ids = ends.map(({ p, n }) =>
          this.vertex([p[0] * cos, p[0] * sin, p[1]], [n[0] * cos, n[0] * sin, n[1]], [-sin, cos, 0], look)
        );
        if (s) this.index.push(last[0], ids[0], ids[1], last[0], ids[1], last[1]);
        last = ids;
      }
    }
    return this;
  }

  ball(x: number, y: number, z: number, radius: number, look: Look) {
    const arc = Array.from({ length: 15 }, (_, i): Point => {
      const a = -Math.PI / 2 + (i / 14) * Math.PI;
      return [Math.max(radius * Math.cos(a), 0), radius * Math.sin(a)];
    });
    return this.place(new THREE.Matrix4().makeTranslation(x, y, z), () => this.turn(arc, { ...look, segments: 24 }));
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute("tangent", new THREE.Float32BufferAttribute(this.tangent, 4));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setAttribute("finish", new THREE.Float32BufferAttribute(this.finish, 1));
    geometry.setIndex(this.index);
    return geometry;
  }
}

/** Machined metal. Colour and roughness come from the geometry, so mixed parts share one material. */
export function metal(options: THREE.MeshPhysicalMaterialParameters = {}) {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 1,
    anisotropy: 0.55, // stretches highlights round turned faces
    ...options,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float finish;\nvarying float vFinish;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFinish = finish;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vFinish;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFinish;");
  };
  return material;
}
