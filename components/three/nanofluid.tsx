"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bevel, circle, metal, roundedRect, Solid, TAU } from "./solids";
import { KeyLight, Stage, Turntable, type Drag, type ModelProps } from "./stage";

const RADIUS = 1.2;
const HEIGHT = 2.35; // of the fluid
const COUNT = 1500;
const upright = new THREE.Matrix4().makeRotationX(-Math.PI / 2); // turned parts stand on Y

/** Laboratory hotplate. */
function buildHotplate() {
  const body = { color: "#87919a", finish: 0.42 };
  const knob = { color: "#c9ced3", finish: 0.26 };
  const solid = new Solid();
  solid.place(upright, () => {
    solid.prism(roundedRect(3.7, 3.7, 0.34), [], { ...body, depth: 0.62, at: -0.52, chamfer: 0.06 });
    solid.prism(roundedRect(3.5, 3.5, 0.3), [], { color: "#14171a", finish: 0.7, depth: 0.1, at: -0.2, chamfer: 0.01 });
    for (const x of [-1.4, 1.4]) for (const y of [-1.4, 1.4]) solid.prism(circle(0.2, x, y), [], { color: "#14171a", finish: 0.8, depth: 0.14, at: -0.88 });
  });
  for (const x of [-1.05, 1.05]) {
    solid.place(new THREE.Matrix4().makeTranslation(x, -0.52, 1.84), () => {
      solid.turn(bevel([[0.3, 0], [0.3, 0.03], [0.235, 0.03], [0.215, 0.24], [0, 0.24]], 0.02), { ...knob, segments: 48 });
      solid.prism([[-0.014, 0.05], [0.014, 0.05], [0.014, 0.19], [-0.014, 0.19]], [], { color: "#14171a", finish: 0.6, depth: 0.01, at: 0.243, chamfer: 0.002 });
    });
  }
  return solid.build();
}

function buildCeramic() {
  const solid = new Solid();
  const look = { color: "#ffffff", finish: 0.3 };
  return solid.place(upright, () => void solid.prism(roundedRect(3.42, 3.42, 0.28), [], { ...look, depth: 0.12, at: -0.1, chamfer: 0.03 })).build();
}

/** Beaker with a rounded base, a rolled lip and a pouring spout. */
function buildGlass() {
  const wall: THREE.Vector2[] = [new THREE.Vector2(0.001, 0)];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + ((i / 10) * Math.PI) / 2;
    wall.push(new THREE.Vector2(RADIUS - 0.12 + 0.18 * Math.cos(a), 0.18 + 0.18 * Math.sin(a)));
  }
  for (let i = 1; i <= 12; i++) wall.push(new THREE.Vector2(RADIUS + 0.06, 0.18 + (i / 12) * (HEIGHT + 0.42)));
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 0.9;
    wall.push(new THREE.Vector2(RADIUS + 0.06 + 0.07 * (1 - Math.cos(a)), HEIGHT + 0.6 + 0.07 * Math.sin(a)));
  }
  const glass = new THREE.LatheGeometry(wall, 128);
  const at = glass.getAttribute("position");
  for (let i = 0; i < at.count; i++) {
    const angle = Math.atan2(at.getZ(i), at.getX(i)) - Math.PI * 0.92;
    const near = Math.exp(-((Math.atan2(Math.sin(angle), Math.cos(angle)) / 0.2) ** 2));
    const pull = 1 + 0.16 * near * THREE.MathUtils.smoothstep(at.getY(i), HEIGHT + 0.28, HEIGHT + 0.66);
    at.setXYZ(i, at.getX(i) * pull, at.getY(i) - 0.03 * (pull - 1), at.getZ(i) * pull);
  }
  glass.computeVertexNormals();
  return glass;
}

/** Glass is nearly invisible face on and bright at grazing angles, and its reflections stay opaque. */
function glassMaterial(side: THREE.Side) {
  const material = new THREE.MeshStandardMaterial({ color: "#000000", roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, side, envMapIntensity: 1.5 });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
      float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
      outgoingLight += vec3(0.5, 0.6, 0.68) * rim * 0.55;
      float shine = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
      gl_FragColor = vec4(outgoingLight / max(shine, 0.001) * min(shine, 1.0), clamp(shine * 0.9 + rim * 0.2, 0.0, 0.92));`
    );
  };
  return material;
}

const fluidVertex = /* glsl */ `
varying vec3 vNormalView;
varying vec3 vEye;
varying float vUp;
void main() {
  vec4 at = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalMatrix * normal;
  vEye = -at.xyz;
  vUp = position.y / ${HEIGHT.toFixed(2)};
  gl_Position = projectionMatrix * at;
}`;
const fluidFragment = /* glsl */ `
uniform float uAmount;
uniform float uWarmth;
varying vec3 vNormalView;
varying vec3 vEye;
varying float vUp;
void main() {
  float through = abs(dot(normalize(vNormalView), normalize(vEye))); // long way through the middle
  vec3 cool = mix(vec3(0.16, 0.26, 0.5), vec3(0.5, 0.58, 0.72), uAmount * 0.7);
  float warm = exp(-vUp * 5.5) * uWarmth;
  vec3 color = mix(cool, vec3(1.0, 0.42, 0.14), warm * 0.75);
  float alpha = (0.1 + 0.2 * uAmount) * (0.45 + 0.55 * through) + warm * 0.12;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

const flow = /* glsl */ `
attribute vec4 seed; // orbit size, start, place round the beaker, grain size
attribute float rank;
uniform float uTime;
uniform float uAmount;
varying float vGrainHeat;
varying float vFar;
// One convection cell: up the middle, out across the top, down the walls and back over the plate
vec3 drift(out float heat) {
  float phase = seed.y * ${TAU.toFixed(5)} - uTime * (0.24 + 0.16 * fract(seed.z * 7.3));
  vec2 d = seed.x * vec2(cos(phase), sin(phase));
  float k = d.x * d.x - d.y * d.y;
  vec2 q = 0.5 * vec2(
    sqrt(max(2.0 + k + 2.828427 * d.x, 0.0)) - sqrt(max(2.0 + k - 2.828427 * d.x, 0.0)),
    sqrt(max(2.0 - k + 2.828427 * d.y, 0.0)) - sqrt(max(2.0 - k - 2.828427 * d.y, 0.0)));
  float r = ${(RADIUS * 0.96).toFixed(3)} * sqrt(clamp(q.x * 0.5 + 0.5, 0.0, 1.0));
  float a = seed.z * ${TAU.toFixed(5)} + uTime * 0.07 + 0.12 * sin(uTime * 0.7 + seed.y * 40.0);
  float since = fract((-phase - 1.5707963) / ${TAU.toFixed(5)}); // 0 leaving the plate, 1 back at it
  heat = max(exp(-since * 4.2), smoothstep(0.84, 1.0, since)) * smoothstep(0.15, 0.85, seed.x);
  return vec3(r * cos(a), 0.06 + (q.y * 0.5 + 0.5) * ${(HEIGHT - 0.14).toFixed(3)}, r * sin(a));
}`;

function buildGrains(amount: number) {
  const grain = new THREE.IcosahedronGeometry(1, 0);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", grain.getAttribute("position"));
  geometry.setAttribute("normal", grain.getAttribute("normal"));
  // The same pseudo-random grains every time, so the still picture matches
  let state = 7;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const seeds = Array.from({ length: COUNT }, () => [Math.sqrt(random()), random(), random(), 0.012 + 0.03 * random() ** 2.2]).flat();
  geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(new Float32Array(seeds), 4));
  geometry.setAttribute("rank", new THREE.InstancedBufferAttribute(new Float32Array(COUNT).map((_, i) => i / COUNT), 1));
  geometry.instanceCount = COUNT;

  const uniforms = { uTime: { value: 0 }, uAmount: { value: amount }, uWarmth: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ color: "#eef1f6", roughness: 0.35, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${flow}`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 centre = drift(vGrainHeat);
        float tumble = uTime * (0.4 + seed.y) + seed.y * 50.0;
        mat3 turn = mat3(cos(tumble), 0.0, -sin(tumble), 0.0, 1.0, 0.0, sin(tumble), 0.0, cos(tumble))
          * mat3(1.0, 0.0, 0.0, 0.0, cos(seed.z * 30.0), sin(seed.z * 30.0), 0.0, -sin(seed.z * 30.0), cos(seed.z * 30.0));
        vec3 objectNormal = turn * normal;`
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `
        float here = smoothstep(rank, rank + 0.06, uAmount * 1.07);
        vec3 transformed = centre + turn * (position * vec3(1.0, 0.72, 0.86)) * seed.w * here;
        vFar = clamp((-(modelViewMatrix * vec4(centre, 1.0)).z - 9.2) / 1.8, 0.0, 1.0); // dimmed by the fluid in front`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uWarmth;\nvarying float vGrainHeat;\nvarying float vFar;")
      .replace("#include <color_fragment>", "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.3, 0.06), vGrainHeat * uWarmth) * (1.0 - 0.55 * vFar);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vec3(1.0, 0.22, 0.03) * vGrainHeat * vGrainHeat * uWarmth * 0.9 * (1.0 - 0.5 * vFar);");
  };
  return { geometry, material, uniforms };
}

/** Fluid surface, drawn up slightly where it meets the glass. */
function buildSurface() {
  const edge: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const r = 0.001 + (i / 24) ** 0.6 * RADIUS;
    edge.push(new THREE.Vector2(r, HEIGHT + 0.07 * Math.exp((r - RADIUS) / 0.05)));
  }
  return new THREE.LatheGeometry(edge, 96);
}

/** White enamel scale, drawn once into a small texture. */
function scaleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  c.fillStyle = c.strokeStyle = "#f4f7f8";
  c.font = "600 62px system-ui, sans-serif";
  c.textBaseline = "middle";
  c.lineWidth = 7;
  for (let i = 1; i <= 10; i++) {
    const y = 1000 - i * 88;
    const major = i % 2 === 0;
    c.beginPath();
    c.moveTo(40, y);
    c.lineTo(major ? 210 : 130, y);
    c.stroke();
    if (major) c.fillText(String(i * 25), 240, y);
  }
  c.fillText("ml", 380, 1000 - 10 * 88);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

interface FluidProps extends ModelProps {
  amount: number; // 0 clear base fluid, 1 full of particles
}

function Beaker({ amount, animate, drag }: FluidProps & { drag: Drag }) {
  const place = useRef<THREE.Group>(null);
  const [m] = useState(() => {
    const grains = buildGrains(amount);
    const fluid = (side: THREE.Side) =>
      new THREE.ShaderMaterial({ vertexShader: fluidVertex, fragmentShader: fluidFragment, uniforms: grains.uniforms, transparent: true, depthWrite: false, side });
    const texture = scaleTexture();
    return {
      grains,
      hotplate: buildHotplate(),
      steel: metal({ metalness: 0.6 }),
      ceramic: buildCeramic(),
      enamel: new THREE.MeshPhysicalMaterial({ color: "#9fa7ad", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }),
      glass: buildGlass(),
      glassBack: glassMaterial(THREE.BackSide),
      glassFront: glassMaterial(THREE.FrontSide),
      body: new THREE.CylinderGeometry(RADIUS, RADIUS - 0.05, HEIGHT, 96, 1, true).translate(0, HEIGHT / 2 + 0.03, 0),
      fluidBack: fluid(THREE.BackSide),
      fluidFront: fluid(THREE.FrontSide),
      surface: buildSurface(),
      water: new THREE.MeshStandardMaterial({ color: "#aebfe0", roughness: 0.06, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
      scale: new THREE.CylinderGeometry(RADIUS + 0.068, RADIUS + 0.068, 2.3, 24, 1, true, -0.1, 0.95).translate(0, 1.27, 0),
      texture,
      ink: new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: 0.85 }),
      glow: new THREE.RingGeometry(0, 1.62, 96).rotateX(-Math.PI / 2),
      ember: new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: "varying vec2 vAt; void main() { vAt = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "varying vec2 vAt; void main() { float r = length(vAt) / 1.62; gl_FragColor = vec4(1.0, 0.27, 0.05, 0.6 * smoothstep(1.0, 0.72, r) * smoothstep(0.2, 0.75, r)); }",
      }),
    };
  });

  useEffect(
    () => () => {
      const { grains, ...rest } = m;
      [grains.geometry, grains.material, ...Object.values(rest)].forEach((item) => item.dispose());
    },
    [m]
  );

  useFrame(({ viewport }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const { uTime, uAmount } = m.grains.uniforms;
    if (animate) uTime.value += delta;
    uAmount.value = THREE.MathUtils.damp(uAmount.value, amount, 3.5, delta);
    place.current!.scale.setScalar(Math.min(viewport.width / 5.5, viewport.height / 5.9));
  });

  return (
    <group ref={place}>
      <KeyLight intensity={2} />
      <Turntable drag={drag} lean={animate ? 0.08 : 0}>
        <group rotation={[0.3, -0.42, 0]}>
          <group position={[0, -0.82, 0]}>
            <mesh geometry={m.hotplate} material={m.steel} />
            <mesh geometry={m.ceramic} material={m.enamel} />
            <mesh geometry={m.glow} material={m.ember} position={[0, -0.03, 0]} renderOrder={0} />
            <mesh position={[0, -0.52, 1.86]}>
              <circleGeometry args={[0.035, 20]} />
              <meshBasicMaterial color="#ff7a2e" />
            </mesh>
            <mesh geometry={m.grains.geometry} material={m.grains.material} frustumCulled={false} position={[0, 0.03, 0]} />
            <mesh geometry={m.glass} material={m.glassBack} renderOrder={1} />
            <mesh geometry={m.body} material={m.fluidBack} renderOrder={2} />
            <mesh geometry={m.surface} material={m.water} renderOrder={3} />
            <mesh geometry={m.body} material={m.fluidFront} renderOrder={4} />
            <mesh geometry={m.glass} material={m.glassFront} renderOrder={5} />
            <mesh geometry={m.scale} material={m.ink} renderOrder={6} />
          </group>
        </group>
      </Turntable>
    </group>
  );
}

export default function Nanofluid(props: FluidProps) {
  return (
    <Stage mood="night" onReady={props.onReady} onLost={props.onLost}>
      {(drag) => <Beaker {...props} drag={drag} />}
    </Stage>
  );
}
