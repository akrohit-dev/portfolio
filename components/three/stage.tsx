"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView } from "framer-motion";
import * as THREE from "three";

export type Drag = React.RefObject<{ x: number; y: number }>;

/** What a page component passes to any of the 3D models. */
export interface ModelProps {
  animate: boolean;
  onReady: () => void;
  onLost: () => void;
}

// [width, height, position, brightness] of the softboxes round the subject
type Panel = [number, number, [number, number, number], number];
const studios: Record<"day" | "night", { walls: number; panels: Panel[] }> = {
  day: {
    walls: 0.42,
    panels: [
      [10, 4, [0, 9, 2], 7],
      [1.6, 11, [-9, 1, 4], 9],
      [1, 9, [9, 2, 1], 6],
      [5, 1.2, [3, 2, 10], 3],
      [9, 2, [0, -9, 3], 0.8],
    ],
  },
  night: {
    walls: 0.045,
    panels: [
      [9, 2.6, [0, 9, 1], 9],
      [1.1, 12, [-9, 2, 2], 11],
      [0.8, 10, [9, 1, -2], 13],
      [3, 0.8, [-2, 3, 10], 3],
      [7, 2.5, [1, -3, 11], 0.9],
    ],
  },
};

/** Studio reflections, generated in code so nothing is downloaded. */
function Studio({ mood }: { mood: "day" | "night" }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const { walls, panels } = studios[mood];
    const room = new THREE.Scene();
    const box = new THREE.BoxGeometry(1, 1, 1);
    const plane = new THREE.PlaneGeometry(1, 1);
    const materials: THREE.Material[] = [];
    const add = (geometry: THREE.BufferGeometry, brightness: number, side: THREE.Side) => {
      const material = new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(brightness), side });
      materials.push(material);
      const mesh = new THREE.Mesh(geometry, material);
      room.add(mesh);
      return mesh;
    };
    add(box, walls, THREE.BackSide).scale.setScalar(24);
    add(plane, walls * 0.25, THREE.DoubleSide).position.set(0, -11, 0);
    room.children[1].rotation.x = Math.PI / 2;
    room.children[1].scale.setScalar(24);
    for (const [width, height, position, brightness] of panels) {
      const panel = add(plane, brightness, THREE.DoubleSide);
      panel.scale.set(width, height, 1);
      panel.position.set(...position);
      panel.lookAt(0, 0, 0);
    }
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(room, 0.015);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      materials.forEach((m) => m.dispose());
      box.dispose();
      plane.dispose();
      generator.dispose();
    };
  }, [gl, scene, mood]);

  return null;
}

/** Off once a slow device has had to give up shadows. */
const ShadowsOn = createContext(true);

/** Main light. It follows the model it is placed in, so its shadows stay sharp wherever that sits. */
export function KeyLight({ intensity, castShadow = false }: { intensity: number; castShadow?: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const aim = useRef<THREE.Object3D>(null);
  const shadowsOn = useContext(ShadowsOn);
  useEffect(() => {
    light.current!.target = aim.current!;
  }, []);
  return (
    <>
      <object3D ref={aim} />
      <directionalLight
        ref={light}
        position={[-3.5, 5, 7]}
        intensity={intensity}
        castShadow={castShadow && shadowsOn}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        shadow-radius={4}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.2, 3.2, 3.2, -3.2, 1, 18]} />
      </directionalLight>
    </>
  );
}

/** Compiles shaders in the background; doing it on the first frame would freeze scrolling. */
function Warmup({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let active = true;
    gl.compileAsync(scene, camera).then(() => {
      // The chip can drop the model while it is being prepared, and this still resolves
      if (!active || gl.getContext().isContextLost()) return;
      gl.render(scene, camera); // uploads the geometry too, while still out of view
      onReady();
    });
    return () => {
      active = false;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

const SMOOTH = 1 / 42; // seconds per frame
const LOWEST = 3;
const WINDOW = 50; // frames averaged before judging
const SETTLE = 10; // frames ignored after a change

/** Reports the average frame time whenever it is longer than `limit`. */
function KeepPace({ limit, onSlow }: { limit: React.RefObject<number>; onSlow: (pace: number) => void }) {
  const frames = useRef({ count: -SETTLE, time: 0 });
  useFrame((_, delta) => {
    const f = frames.current;
    if (delta > 0.25) return; // just resumed
    if (f.count++ < 0) return;
    f.time += delta;
    if (f.count < WINDOW) return;
    const pace = f.time / f.count;
    f.count = -SETTLE;
    f.time = 0;
    if (pace > limit.current) onSlow(pace);
  });
  return null;
}

/**
 * Lowers the quality step by step on devices that can't keep up: resolution, shadows, then
 * resolution again. Before each step drawing pauses for a few frames to time the display alone,
 * because battery savers cap every page at 30 frames a second and lower quality wouldn't help.
 */
function useQuality() {
  const [level, setLevel] = useState(0);
  const [slowPace, setSlowPace] = useState(0); // above 0 while the display is being timed
  const limit = useRef(SMOOTH);

  useEffect(() => {
    if (!slowPace) return;
    const ticks: number[] = [];
    const tick = (now: number) => {
      ticks.push(now);
      if (ticks.length < 9) {
        request = requestAnimationFrame(tick);
        return;
      }
      // The first ticks may still be catching up with the last drawing
      const gaps = ticks.slice(3).map((t, i) => t - ticks[i + 2]).sort((a, b) => a - b);
      limit.current = Math.max(SMOOTH, (gaps[gaps.length >> 1] / 1000) * 1.35);
      if (slowPace > limit.current) setLevel((n) => n + 1);
      setSlowPace(0);
    };
    let request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [slowPace]);

  const dpr: number | [number, number] = level === 0 ? [1, 1.5] : level < LOWEST ? 1 : 0.75;
  return { level, limit, dpr, timing: slowPace > 0, onSlow: setSlowPace };
}

/** Turns its children as the visitor drags, and leans very slightly towards the mouse. */
export function Turntable({ drag, lean = 0, children }: { drag: Drag; lean?: number; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!lean || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth - 0.5) * 2 * lean;
      mouse.current.y = (event.clientY / window.innerHeight - 0.5) * 2 * lean;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [lean]);

  useFrame((_, delta) => {
    const g = group.current!;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, drag.current.x + mouse.current.x, 6, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, drag.current.y + mouse.current.y * 0.6, 6, delta);
  });
  return <group ref={group}>{children}</group>;
}

interface StageProps extends Omit<ModelProps, "animate"> {
  mood: "day" | "night";
  shadows?: boolean;
  children: (drag: Drag) => React.ReactNode;
}

/** A transparent 3D canvas that can be dragged and stops drawing off screen. */
export function Stage({ mood, shadows = false, onReady, onLost, children }: StageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0 });
  const last = useRef({ x: 0, y: 0 });
  const visible = useInView(frame, { margin: "100px" });
  const [ready, setReady] = useState(false);
  const { level, limit, dpr, timing, onSlow } = useQuality();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);
  const done = useCallback(() => {
    setReady(true);
    onReady();
  }, [onReady]);

  const onPointerMove = (event: React.PointerEvent) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    // Measured by hand: movementX is unreliable for touch in Safari
    drag.current.x += (event.clientX - last.current.x) * 0.007;
    drag.current.y = THREE.MathUtils.clamp(drag.current.y + (event.clientY - last.current.y) * 0.007, -0.9, 0.9);
    last.current = { x: event.clientX, y: event.clientY };
  };

  return (
    <div
      ref={frame}
      className="h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(event) => {
        last.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={onPointerMove}
    >
      <Canvas
        dpr={dpr} // a prop, because Canvas applies it again on every render
        flat
        shadows={shadows ? "percentage" : false}
        resize={{ scroll: false }}
        camera={{ position: [0, 0, 10], fov: 32 }}
        frameloop={ready && visible && !timing ? "always" : "never"}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping; // keeps the blue and bronze true
          // Reading shader errors forces a blocking compile, so only do it in development
          gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          // Phones drop the GPU under memory pressure; the page swaps the picture in and starts again.
          // Removing the model loses the context too, which is no fault to recover from
          gl.domElement.addEventListener("webglcontextlost", () => mounted.current && onLost(), { once: true });
        }}
      >
        <Studio mood={mood} />
        <ShadowsOn.Provider value={level < 2}>{children(drag)}</ShadowsOn.Provider>
        {level < LOWEST && <KeepPace key={level} limit={limit} onSlow={onSlow} />}
        <Warmup onReady={done} />
      </Canvas>
    </div>
  );
}
