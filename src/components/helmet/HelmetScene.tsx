import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { HelmetLighting } from "./HelmetLighting";
import { HelmetModel } from "./HelmetModel";
import { isNarrowPortrait, type HelmetController } from "./helmet-config";

export function HelmetScene({
  url,
  controller,
  onReady,
  overlay,
}: {
  url: string;
  overlay: RefObject<SVGSVGElement | null>;
  controller: HelmetController;
  onReady: (invalidate: () => void) => () => void;
}) {
  const root = useRef<Group>(null);
  const readyFrame = useRef<number | null>(null);
  const readyCleanup = useRef<(() => void) | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
    return () => {
      if (readyFrame.current !== null) window.cancelAnimationFrame(readyFrame.current);
      readyCleanup.current?.();
      readyCleanup.current = null;
    };
  }, [invalidate]);

  useFrame(({ camera, size }) => {
    const pose = controller.current.pose;
    camera.position.set(pose.cameraX, pose.cameraY, pose.cameraZ);
    camera.lookAt(0, -0.12 * pose.separation, 0);
    camera.updateMatrixWorld();

    if (root.current) {
      const { width, height } = size;
      const aspect = width / Math.max(1, height);
      const portraitFit = Math.min(1, aspect * (1.12 + 0.10 * pose.separation));
      const lateralFit = Math.min(1, Math.max(0, (aspect - 0.75) * 2));
      let scale = portraitFit;
      let x = pose.modelX * lateralFit;
      let y = pose.modelY;

      // The product configurator has its own viewport and no story copy.
      if (overlay.current) {
        if (width <= 384 && height <= 720 && aspect <= 2 / 3) {
          scale *= 0.94 - 0.12 * pose.separation;
          y -= 0.23 + 0.13 * pose.separation;
        } else if (width >= 752 && width <= 1056 && aspect >= 3 / 5 && aspect <= 4 / 5) {
          scale *= 0.9 - 0.06 * pose.separation;
          y -= (height >= 1200 ? 0.12 : 0.26) * (1 - pose.separation);
        } else if (width >= 1024 && width <= 1376 && height >= 672 && aspect >= 5 / 4 && aspect <= 19 / 12) {
          scale *= 0.82;
          x *= 0.75 + 0.25 * pose.separation;
          x += 0.22 * pose.separation;
          y -= 0.03 + 0.24 * pose.separation;
        }

        if (isNarrowPortrait(width, height)) {
          const spread = pose.separation;
          const transition = 4 * spread * (1 - spread);
          scale *= 1 - 0.065 * spread - 0.06 * transition;
          x -= 0.1 * transition;
          y -= 0.14 * spread + 0.12 * transition;
        }
      }

      root.current.scale.setScalar(scale);
      root.current.rotation.y = pose.rotationY;
      root.current.position.set(x, y, 0);
    }
  }, -2);

  useFrame(() => {
    if (readyFrame.current !== null || readyCleanup.current) return;
    // The callback runs after this frame has been drawn, avoiding a poster
    // handoff that reveals a cleared canvas before its first rendered image.
    readyFrame.current = window.requestAnimationFrame(() => {
      readyFrame.current = null;
      readyCleanup.current = onReady(invalidate);
    });
  }, -3);

  return (
    <>
      <HelmetLighting />
      <group ref={root}>
        <HelmetModel url={url} controller={controller} overlay={overlay} />
      </group>
    </>
  );
}
