"use client";

import { createRoot, extend } from "@react-three/fiber";
import { Component, Suspense, useEffect, useRef, type ReactNode } from "react";
import { CubeCamera, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { HelmetCallouts } from "./HelmetCallouts";
import { HelmetScene } from "./HelmetScene";
import { type HelmetController } from "./helmet-config";

extend({ CubeCamera, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry });

type CanvasProps = {
  url: string;
  showCallouts?: boolean;
  controller: HelmetController;
  onReady: (invalidate: () => void) => () => void;
  onFailure: () => void;
};

class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HelmetCanvas({ url, controller, onReady, onFailure, showCallouts = true }: CanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const viewport = element?.parentElement;
    if (!element || !viewport) return;

    let active = true;
    let observer: ResizeObserver | undefined;
    let root: ReturnType<typeof createRoot<HTMLCanvasElement>> | undefined;

    async function mount(element: HTMLCanvasElement, viewport: HTMLElement) {
      const size = { width: viewport.clientWidth, height: viewport.clientHeight, top: 0, left: 0 };
      const pose = controller.current.pose;
      try {
        root = createRoot(element);
        await root.configure({
          size,
          frameloop: "demand",
          dpr: [1, 1.5],
          shadows: "percentage",
          gl: { alpha: true, antialias: true },
          camera: {
            fov: 32,
            near: 0.1,
            far: 30,
            position: [pose.cameraX, pose.cameraY, pose.cameraZ],
          },
        });
        if (!active) return;

        const store = root.render(
          <SceneBoundary onFailure={onFailure}>
            <Suspense fallback={null}>
              <HelmetScene url={url} controller={controller} onReady={onReady} overlay={overlay} />
            </Suspense>
          </SceneBoundary>,
        );

        observer = new ResizeObserver(([entry]) => {
          const { width, height } = entry.contentRect;
          if (active && width > 0 && height > 0) {
            store.getState().setSize(width, height);
          }
        });
        observer.observe(viewport);
      } catch {
        if (active) onFailure();
      }
    }

    // Wait for the viewport to paint before allocating a WebGL context.
    const frame = window.requestAnimationFrame(() => void mount(element, viewport));
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    element.addEventListener("webglcontextlost", handleContextLost);

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      element.removeEventListener("webglcontextlost", handleContextLost);
      observer?.disconnect();
      root?.unmount();
    };
  }, [url, controller, onReady, onFailure]);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="helmet-canvas" />
      {showCallouts && <HelmetCallouts overlay={overlay} />}
    </>
  );
}
