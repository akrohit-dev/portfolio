"use client";

import { Component, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView } from "framer-motion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Drag = React.RefObject<{ x: number; y: number }>;

/** Studio reflections, generated in code so nothing is downloaded. */
function Studio() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.03);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene]);
  return <directionalLight position={[3, 5, 6]} intensity={1.6} />;
}

/** Compiles shaders in the background; doing it on the first frame would freeze scrolling. */
function Warmup({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let active = true;
    gl.compileAsync(scene, camera).then(() => {
      if (!active) return;
      gl.render(scene, camera); // uploads the geometry too, while still out of view
      onReady();
    });
    return () => {
      active = false;
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Turns its children as the visitor drags. */
export function Turntable({ drag, children }: { drag: Drag; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const g = group.current!;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, drag.current.x, 7, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, drag.current.y, 7, delta);
  });
  return <group ref={group}>{children}</group>;
}

/** The models illustrate the text, so without WebGL the page simply goes on without them. */
class HideOnError extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface StageProps {
  label: string;
  className?: string;
  children: (drag: Drag) => React.ReactNode;
}

/** A transparent 3D canvas that can be dragged and stops drawing off screen. */
export function Stage({ label, className, children }: StageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0 });
  const last = useRef({ x: 0, y: 0 });
  const visible = useInView(frame, { margin: "100px" });
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    setSupported(!!context);
  }, []);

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
      role="img"
      aria-label={label}
      className={`cursor-grab touch-pan-y select-none active:cursor-grabbing ${className ?? ""}`}
      onPointerDown={(event) => {
        last.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={onPointerMove}
    >
      {supported && (
        <HideOnError>
          <Canvas
            dpr={[1, 1.5]}
            resize={{ scroll: false }}
            camera={{ position: [0, 0, 10], fov: 32 }}
            frameloop={ready && visible ? "always" : "never"}
            onCreated={({ gl }) => {
              // Reading shader errors forces a blocking compile, so only do it in development
              gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
            }}
            className={`transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
          >
            <Studio />
            {children(drag)}
            <Warmup onReady={onReady} />
          </Canvas>
        </HideOnError>
      )}
    </div>
  );
}
