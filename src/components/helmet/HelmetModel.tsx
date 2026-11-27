import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Euler, Mesh, Quaternion, Vector3 } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { useFrame } from "@react-three/fiber";
import { helmetParts, type HelmetController, type HelmetMeshMapping } from "./helmet-config";

type HelmetModelProps = {
  url: string;
  mapping: HelmetMeshMapping;
  controller: HelmetController;
};

export function HelmetModel({ url, mapping, controller }: HelmetModelProps) {
  const { scene } = useGLTF(url, false, false);

  const model = useMemo(() => {
    const object = clone(scene);

    object.traverse((node) => {
      if (node instanceof Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });

    const bounds = new Box3().setFromObject(object, true);
    const size = bounds.getSize(new Vector3());
    const diameter = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(diameter) || diameter <= 0) {
      throw new Error("The helmet GLB has no usable mesh bounds.");
    }

    const scale = 2 / diameter;
    const center = bounds.getCenter(new Vector3()).multiplyScalar(-scale);
    const targets = helmetParts.flatMap((part) =>
      mapping[part].flatMap(({ nodeName, offset, rotation, scale: scaleMultiplier }) => {
        const node = object.getObjectByName(nodeName);
        if (!node) return [];

        const position = node.position.clone();
        const quaternion = node.quaternion.clone();
        const originalScale = node.scale.clone();

        return [{
          node,
          position,
          quaternion,
          scale: originalScale,
          targetPosition: position.clone().add(new Vector3(...(offset ?? [0, 0, 0]))),
          targetQuaternion: quaternion.clone().multiply(
            new Quaternion().setFromEuler(new Euler(...(rotation ?? [0, 0, 0]))),
          ),
          targetScale: originalScale.clone().multiply(new Vector3(...(scaleMultiplier ?? [1, 1, 1]))),
        }];
      }),
    );

    return { object, scale, center, targets };
  }, [mapping, scene]);

  useFrame(() => {
    const { separation } = controller.current.pose;

    for (const target of model.targets) {
      target.node.position.lerpVectors(target.position, target.targetPosition, separation);
      target.node.quaternion.slerpQuaternions(
        target.quaternion, target.targetQuaternion, separation,
      );
      target.node.scale.lerpVectors(target.scale, target.targetScale, separation);
    }
  });

  return (
    <group position={model.center} scale={model.scale} dispose={null}>
      <primitive object={model.object} />
    </group>
  );
}
