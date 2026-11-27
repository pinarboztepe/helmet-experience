import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Euler, Mesh, MeshPhysicalMaterial, Quaternion, Vector3 } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { useFrame } from "@react-three/fiber";
import { helmetParts, visorHinge, type HelmetController, type HelmetMeshMapping } from "./helmet-config";

type HelmetModelProps = {
  url: string;
  mapping: HelmetMeshMapping;
  controller: HelmetController;
};

export function HelmetModel({ url, mapping, controller }: HelmetModelProps) {
  const { scene } = useGLTF(url, false, false);

  const model = useMemo(() => {
    const object = clone(scene);

    const matteShell = new MeshPhysicalMaterial({
      name: "VANTA Matte Black",
      color: "#232428",
      roughness: 0.58,
      metalness: 0.04,
      clearcoat: 0.16,
      clearcoatRoughness: 0.52,
    });

    const targets = helmetParts.flatMap((part) =>
      mapping[part].flatMap(({ nodeName, materialName, offset, rotation, scale: scaleMultiplier }) => {
        const group = object.getObjectByName(nodeName);
        if (!group) return [];
        const nodes = materialName
          ? [group, ...group.children].filter((node) =>
            node instanceof Mesh && !Array.isArray(node.material) && node.material.name === materialName,
          )
          : [group];

        return nodes.map((node) => {
          const position = node.position.clone();
          const quaternion = node.quaternion.clone();
          const originalScale = node.scale.clone();

          return {
            part,
            node,
            position,
            quaternion,
            scale: originalScale,
            targetPosition: position.clone().add(new Vector3(...(offset ?? [0, 0, 0]))),
            targetQuaternion: quaternion.clone().multiply(
              new Quaternion().setFromEuler(new Euler(...(rotation ?? [0, 0, 0]))),
            ),
            targetScale: originalScale.clone().multiply(new Vector3(...(scaleMultiplier ?? [1, 1, 1]))),
          };
        });
      }),
    );

    object.traverse((node) => {
      if (!(node instanceof Mesh) || Array.isArray(node.material)) return;

      const name = node.material.name;
      node.visible = name !== "Decal_R";
      node.castShadow = node.visible && name !== "Visor_Smoke";
      node.receiveShadow = node.castShadow;
    });

    for (const { part, node } of targets) {
      if (part === "outerShell" && node instanceof Mesh) node.material = matteShell;
    }

    const bounds = new Box3().setFromObject(object, true);
    const size = bounds.getSize(new Vector3());
    const diameter = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(diameter) || diameter <= 0) {
      throw new Error("The helmet GLB has no usable mesh bounds.");
    }

    const scale = 2 / diameter;
    const center = bounds.getCenter(new Vector3()).multiplyScalar(-scale);
    const visor = targets.find(({ node }) => node.name === visorHinge.nodeName)?.node;
    const pivot = new Vector3(...visorHinge.pivot);
    const hingeAxis = new Vector3(...visorHinge.axis);

    return { object, scale, center, targets, visor, pivot, hingeAxis, matteShell };
  }, [mapping, scene]);

  useEffect(() => () => model.matteShell.dispose(), [model]);

  const hingeRotation = useMemo(() => new Quaternion(), []);
  const hingeShift = useMemo(() => new Vector3(), []);
  const scaledPivot = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const { separation, visorAngle } = controller.current.pose;

    for (const target of model.targets) {
      target.node.position.lerpVectors(target.position, target.targetPosition, separation);
      target.node.quaternion.slerpQuaternions(
        target.quaternion, target.targetQuaternion, separation,
      );
      target.node.scale.lerpVectors(target.scale, target.targetScale, separation);
    }

    const { visor, pivot, hingeAxis } = model;
    if (visor && visorAngle !== 0) {
      hingeRotation.setFromAxisAngle(hingeAxis, visorAngle);
      // Compensate for the exported node origin so the measured hinge stays fixed.
      scaledPivot.copy(pivot).multiply(visor.scale);
      hingeShift.copy(scaledPivot).applyQuaternion(hingeRotation).negate().add(scaledPivot);
      visor.position.add(hingeShift.applyQuaternion(visor.quaternion));
      visor.quaternion.multiply(hingeRotation);
    }
  });

  return (
    <group position={model.center} scale={model.scale} dispose={null}>
      <primitive object={model.object} />
    </group>
  );
}
