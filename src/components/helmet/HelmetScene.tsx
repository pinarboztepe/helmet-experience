import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { HelmetLighting } from "./HelmetLighting";
import { HelmetModel } from "./HelmetModel";
import { helmetMeshMapping, type HelmetController } from "./helmet-config";

export function HelmetScene({
  url,
  controller,
  onReady,
}: {
  url: string;
  controller: HelmetController;
  onReady: (invalidate: () => void) => () => void;
}) {
  const root = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
    return onReady(invalidate);
  }, [invalidate, onReady]);

  useFrame(({ camera, size }) => {
    const pose = controller.current.pose;
    camera.position.set(pose.cameraX, pose.cameraY, pose.cameraZ);
    camera.lookAt(0, 0, 0);

    if (root.current) {
      const aspect = size.width / Math.max(1, size.height);
      const portraitFit = Math.min(1, aspect * 1.04);
      const lateralFit = Math.min(1, Math.max(0, (aspect - 0.75) * 2));
      root.current.scale.setScalar(portraitFit);
      root.current.rotation.y = pose.rotationY;
      root.current.position.set(pose.modelX * lateralFit, pose.modelY, 0);
    }
  });

  return (
    <>
      <HelmetLighting />
      <group ref={root}>
        <HelmetModel url={url} mapping={helmetMeshMapping} controller={controller} />
      </group>
    </>
  );
}
