"use client";

import { Component, useCallback, useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

/**
 * `picture` means the still is all there will be: no WebGL 2, data saver, a failed download,
 * or a graphics chip that keeps dropping the model.
 */
export type ModelStatus = "loading" | "live" | "picture";

/** If a model can't be downloaded or drawn, its still picture simply stays. */
class KeepPicture extends Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Needs WebGL 2, and respects a visitor who has asked their browser to save data. */
function canDraw() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return false;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!context;
}

const MAX_RESTARTS = 2;

interface ModelFrameProps {
  label: string;
  picture: StaticImageData;
  pictureClassName?: string;
  priority?: boolean;
  load?: boolean;
  className?: string;
  onStatus?: (status: ModelStatus) => void;
  children: (events: { onReady: () => void; onLost: () => void }) => React.ReactNode;
}

/**
 * Shows a still of a 3D model straight away, then swaps in the live one once it is ready.
 * The still returns if the graphics chip drops the model, which is then started again.
 */
export function ModelFrame({ label, picture, pictureClassName, priority, load = true, className, onStatus, children }: ModelFrameProps) {
  const [supported, setSupported] = useState<boolean>(); // unknown until the page is running
  const [restarts, setRestarts] = useState(0);
  const [liveRun, setLiveRun] = useState<number | null>(null); // which start, if any, is on screen
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const canRun = supported !== false && restarts <= MAX_RESTARTS;
  const ready = canRun && liveRun === restarts;
  const status: ModelStatus = ready ? "live" : canRun ? "loading" : "picture";

  useEffect(() => {
    setSupported(canDraw());
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => onStatus?.(status), [status, onStatus]);

  const onReady = useCallback(() => setLiveRun(restarts), [restarts]);
  const onLost = useCallback(() => {
    setLiveRun(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRestarts((n) => n + 1), 1000);
  }, []);
  const onFail = useCallback(() => setSupported(false), []);

  return (
    <div role="img" aria-label={label} data-model={ready ? "live" : "still"} className={className}>
      <Image
        src={picture}
        alt=""
        unoptimized // already small; resizing on request would only delay the first view
        priority={priority}
        draggable={false}
        className={cn(
          "pointer-events-none absolute select-none object-contain transition-opacity",
          // Stays until the live model has fully covered it, so the swap never dips
          ready ? "opacity-0 delay-500 duration-200" : "opacity-100 duration-300",
          pictureClassName
        )}
      />
      {supported && load && canRun && (
        <div key={restarts} className={cn("absolute inset-0 transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
          <KeepPicture onFail={onFail}>{children({ onReady, onLost })}</KeepPicture>
        </div>
      )}
    </div>
  );
}
