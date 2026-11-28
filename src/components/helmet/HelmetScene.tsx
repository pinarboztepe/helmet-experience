import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { HelmetLighting } from "./HelmetLighting";
import { HelmetModel } from "./HelmetModel";
import { type HelmetController } from "./helmet-config";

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
      const aspect = size.width / Math.max(1, size.height);
      const portraitFit = Math.min(1, aspect * (1.12 + 0.10 * pose.separation));
      const lateralFit = Math.min(1, Math.max(0, (aspect - 0.75) * 2));
      root.current.scale.setScalar(portraitFit);
      root.current.rotation.y = pose.rotationY;
      root.current.position.set(pose.modelX * lateralFit, pose.modelY, 0);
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
