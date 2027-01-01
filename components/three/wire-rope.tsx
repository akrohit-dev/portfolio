"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bevel, circle, metal, Solid, TAU, type Point } from "./solids";
import { KeyLight, Stage, Turntable, type Drag, type ModelProps } from "./stage";

/**
 * A 6 x 19 Seale rope: six strands of 1 + 9 + 9 wires round a seven-wire core. Every wire is
 * the same tube, bent into place on the graphics chip, so unlaying the rope costs nothing.
 */
const LENGTH = 7.4;
const wires: number[][] = []; // strand angle, strand radius, wire angle, wire radius, thickness
const STRAND = 0.41;
for (let strand = 0; strand < 6; strand++) {
  const a = (strand * TAU) / 6;
  wires.push([a, STRAND, 0, 0, 0.049]);
  for (let i = 0; i < 9; i++) {
    wires.push([a, STRAND, (i * TAU) / 9, 0.076, 0.0265]);
    wires.push([a, STRAND, ((i + 0.5) * TAU) / 9, 0.1527, 0.0522]);
  }
}
wires.push([0, 0, 0, 0, 0.066]);
for (let i = 0; i < 6; i++) wires.push([0, 0, (i * TAU) / 6, 0.133, 0.066]);

const bend = /* glsl */ `
attribute vec4 lay;
attribute float gauge;
uniform float uOpen;
uniform float uHeat;
varying float vShade;
varying float vHeat;
const float LEN = ${LENGTH.toFixed(1)};

float flareAt(float t) { return uOpen * pow(smoothstep(0.44, 1.0, t), 1.6); }

vec3 strandAt(float t) {
  float flare = flareAt(t);
  float x = (t - 0.5) * LEN;
  float a = lay.x + x * ${(TAU / 6).toFixed(5)} - flare * 1.5;
  float r = lay.y * (1.0 + flare * 2.9);
  return vec3(x - flare * lay.y * 1.5, r * cos(a), r * sin(a));
}

vec3 wireAt(float t, out vec3 outward) {
  vec3 centre = strandAt(t);
  vec3 along = normalize(strandAt(t + 0.002) - centre);
  outward = lay.y > 0.0 ? normalize(vec3(0.0, centre.yz)) : vec3(0.0, 1.0, 0.0);
  vec3 n = normalize(outward - along * dot(outward, along));
  vec3 b = cross(along, n);
  float flare = flareAt(t);
  float a = lay.z - (t - 0.5) * LEN * ${(TAU / 1.75).toFixed(5)};
  // The wires of an unlaid strand spring apart a little at the cut
  float r = lay.w * (1.0 + 0.9 * flare * smoothstep(0.8, 1.0, t));
  return centre + r * (cos(a) * n + sin(a) * b);
}
`;

// Steel's own colours: straw, purple and blue oxide from about 200 C, then a red glow from about 525 C
const heatColours = /* glsl */ `
varying float vShade;
varying float vHeat;
vec3 oxide(float c) {
  vec3 tint = mix(vec3(1.0), vec3(0.95, 0.72, 0.34), smoothstep(190.0, 235.0, c));
  tint = mix(tint, vec3(0.5, 0.2, 0.36), smoothstep(240.0, 280.0, c));
  tint = mix(tint, vec3(0.13, 0.24, 0.62), smoothstep(280.0, 315.0, c));
  tint = mix(tint, vec3(0.3, 0.36, 0.42), smoothstep(325.0, 400.0, c));
  return mix(tint, vec3(0.16), smoothstep(430.0, 620.0, c));
}
vec3 glow(float c) {
  float h = smoothstep(510.0, 960.0, c);
  vec3 tone = mix(vec3(0.5, 0.012, 0.0), vec3(1.0, 0.13, 0.01), smoothstep(0.0, 0.5, h));
  tone = mix(tone, vec3(1.0, 0.36, 0.05), smoothstep(0.5, 1.0, h));
  return tone * h * (0.4 + 1.1 * h);
}
`;

function buildWires(open: number, celsius: number) {
  const STEPS = 132;
  const SIDES = 8;
  const geometry = new THREE.InstancedBufferGeometry();
  const spots: number[] = []; // place along the wire, angle round it, 1 on the cut face
  const index: number[] = [];
  const row = SIDES + 1;
  for (let i = 0; i <= STEPS; i++) for (let j = 0; j <= SIDES; j++) spots.push(i / STEPS, (j / SIDES) * TAU, 0);
  for (let i = 0; i < STEPS; i++) {
    for (let j = 0; j < SIDES; j++) {
      const a = i * row + j;
      index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const rim = spots.length / 3;
  for (let j = 0; j <= SIDES; j++) spots.push(1, (j / SIDES) * TAU, 1);
  spots.push(1, 0, 2);
  for (let j = 0; j < SIDES; j++) index.push(rim + j, rim + SIDES + 1, rim + j + 1);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(spots.length), 3));
  geometry.setAttribute("lay", new THREE.InstancedBufferAttribute(new Float32Array(wires.flatMap((w) => w.slice(0, 4))), 4));
  geometry.setAttribute("gauge", new THREE.InstancedBufferAttribute(new Float32Array(wires.map((w) => w[4])), 1));
  geometry.instanceCount = wires.length;
  geometry.setIndex(index);

  const uniforms = { uOpen: { value: open }, uHeat: { value: celsius } };
  const material = new THREE.MeshStandardMaterial({ color: "#c9d0d5", metalness: 1, roughness: 0.27, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${bend}`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 outward, unused;
        float t = position.x;
        vec3 centre = wireAt(t, outward);
        vec3 along = normalize(wireAt(t + 0.002, unused) - centre);
        vec3 n = normalize(outward - along * dot(outward, along));
        vec3 b = cross(along, n);
        vec3 side = cos(position.y) * n + sin(position.y) * b;
        vec3 objectNormal = position.z > 0.0 ? along : side;
        // Light reaches the crowns of the strands but not the grooves between them
        float deep = smoothstep(0.3, 0.6, length(centre.yz + side.yz * gauge));
        float facing = smoothstep(-0.5, 0.75, dot(side, outward));
        vShade = mix(mix(0.1, 1.0, deep * facing), 0.45 + 0.55 * facing, min(1.0, flareAt(t) * 2.2));
        if (position.z > 0.0) vShade = 0.6;
        vHeat = mix(20.0, uHeat, smoothstep(-0.05, 0.3, t)) * (1.0 - 0.05 * (1.0 - facing));`
      )
      .replace("#include <begin_vertex>", "vec3 transformed = centre + (position.z > 1.5 ? vec3(0.0) : side * gauge * 0.985);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${heatColours}`)
      .replace("#include <color_fragment>", "diffuseColor.rgb *= vShade * oxide(vHeat);")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.6, smoothstep(330.0, 650.0, vHeat));")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += glow(vHeat) * (0.12 + 0.88 * vShade * vShade);");
  };
  return { geometry, material, uniforms };
}

/** Forged open socket, as fitted to the end of a crane rope, and a bronze seizing band. */
function buildSocket() {
  const steel = { color: "#aab2b8", finish: 0.36 };
  const bright = { color: "#dfe3e6", finish: 0.17 };
  const solid = new Solid();
  const along = new THREE.Matrix4().makeRotationY(Math.PI / 2); // turned parts lie along the rope
  solid.place(along, () => {
    solid.turn(
      bevel([[0, -4.5], [0.95, -4.5], [1.06, -4.3], [1.06, -4.02], [0.98, -3.9], [0.79, -2.5], [0.86, -2.46], [0.86, -2.24], [0.72, -2.2], [0.64, -2.2], [0.64, -2.5]], 0.035),
      { ...steel, segments: 96 }
    );
    const band: Point[] = [];
    for (let i = 0; i < 9; i++) {
      for (let k = 0; k <= 8; k++) {
        const a = -Math.PI / 2 + (k / 8) * Math.PI;
        band.push([0.615 + 0.034 * Math.cos(a), -0.86 + i * 0.068 + 0.034 * Math.sin(a)]);
      }
    }
    solid.turn(band, { color: "#bd9468", finish: 0.24, segments: 72 });
  });
  const lug = [
    ...Array.from({ length: 25 }, (_, i): Point => {
      const a = Math.PI / 2 + (i / 24) * Math.PI;
      return [-5.9 + 0.62 * Math.cos(a), 0.62 * Math.sin(a)];
    }),
    [-4.3, -0.92] as Point,
    [-4.3, 0.92] as Point,
  ];
  for (const z of [-0.66, 0.66]) solid.prism(lug, [circle(0.3, -5.9, 0, 40)], { ...steel, depth: 0.34, at: z, chamfer: 0.04 });
  solid.place(new THREE.Matrix4().makeTranslation(-5.9, 0, 0), () =>
    solid.turn(bevel([[0, -1.08], [0.285, -1.08], [0.285, 0.9], [0.44, 0.9], [0.44, 1.1], [0, 1.1]], 0.03), { ...bright, segments: 48 })
  );
  return solid.build();
}

const haloShader = {
  uniforms: { uGlow: { value: 0 } },
  vertexShader: "varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader:
    "uniform float uGlow; varying vec2 vAt; void main() { float d = max(0.0, 1.0 - length(vAt)); gl_FragColor = vec4(1.0, 0.3, 0.07, d * d * 0.3 * uGlow); }",
};

interface RopeProps extends ModelProps {
  open: number; // 0 laid, 1 fanned out
  celsius: number;
}

function Rope({ open, celsius, animate, drag }: RopeProps & { drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.ShaderMaterial>(null);
  const [rope] = useState(() => buildWires(open, celsius));
  const socket = useMemo(buildSocket, []);
  const steel = useMemo(() => metal({ anisotropy: 0.4 }), []);
  useEffect(
    () => () => [rope.geometry, rope.material, socket, steel].forEach((item) => item.dispose()),
    [rope, socket, steel]
  );

  useFrame(({ viewport }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (animate) spin.current!.rotation.x += delta * 0.16;
    const { uOpen, uHeat } = rope.uniforms;
    uOpen.value = THREE.MathUtils.damp(uOpen.value, open, 5, delta);
    uHeat.value = THREE.MathUtils.damp(uHeat.value, celsius, 3, delta); // metal takes time to heat
    // Hot steel lights the socket and the air round it
    const hot = THREE.MathUtils.smoothstep(uHeat.value, 540, 950);
    lamp.current!.intensity = hot * 16;
    halo.current!.uniforms.uGlow.value = hot;
    place.current!.scale.setScalar(Math.min(viewport.width / 9.2, viewport.height / 6.6));
  });

  return (
    <group ref={place}>
      <KeyLight intensity={2.2} />
      <Turntable drag={drag} lean={animate ? 0.08 : 0}>
        <group rotation={[0.1, -0.5, 0.4]} position={[0.5, 0.3, 0]}>
          <pointLight ref={lamp} position={[-0.6, 0.5, 1.1]} color="#ff6a1f" intensity={0} distance={6} />
          <mesh position={[0.9, 0, -1.2]} rotation={[0, 0.3, 0]} renderOrder={-1}>
            <planeGeometry args={[7.6, 4.4]} />
            <shaderMaterial ref={halo} args={[haloShader]} transparent depthWrite={false} />
          </mesh>
          <group ref={spin}>
            <mesh geometry={rope.geometry} material={rope.material} frustumCulled={false} />
            <mesh geometry={socket} material={steel} />
          </group>
        </group>
      </Turntable>
    </group>
  );
}

export default function WireRope(props: RopeProps) {
  return (
    <Stage mood="night" onReady={props.onReady} onLost={props.onLost}>
      {(drag) => <Rope {...props} drag={drag} />}
    </Stage>
  );
}
