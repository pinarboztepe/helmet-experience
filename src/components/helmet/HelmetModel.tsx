import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Group, MathUtils, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { useFrame } from "@react-three/fiber";
import { helmetPartDefinitions, helmetParts, isNarrowPortrait, matteBlack, visorHinge, type HelmetController } from "./helmet-config";

type HelmetModelProps = {
  url: string;
  controller: HelmetController;
  overlay: RefObject<SVGSVGElement | null>;
};

function materialName(node: unknown) {
  return node instanceof Mesh && !Array.isArray(node.material) ? node.material.name : undefined;
}

export function HelmetModel({ url, controller, overlay }: HelmetModelProps) {
  const { scene } = useGLTF(url, false, false);

  const model = useMemo(() => {
    const object = clone(scene);
    const bounds = new Box3().setFromObject(object, true);
    const size = bounds.getSize(new Vector3());
    const diameter = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(diameter) || diameter <= 0) {
      throw new Error("The helmet GLB has no usable mesh bounds.");
    }

    let sourceShell: MeshStandardMaterial | undefined;
    object.traverse((node) => {
      if (sourceShell || !(node instanceof Mesh) || Array.isArray(node.material)) return;
      if (node.material.name === helmetParts.outerShell.materialName && node.material instanceof MeshStandardMaterial) {
        sourceShell = node.material;
      }
    });
    if (!sourceShell) throw new Error("The helmet GLB has no usable outer shell material.");

    // Clone the authored PBR material so its texture maps remain intact in every finish.
    const matteShell = new MeshPhysicalMaterial().copy(sourceShell as MeshPhysicalMaterial);
    matteShell.name = "VANTA Matte Shell";
    matteShell.color.set(matteBlack);
    // The authored base-colour map is the source of the racing stripes. Keep the
    // other PBR maps on this clone so surface and finish detail remain intact.
    matteShell.map = null;
    matteShell.roughness = 0.62;
    matteShell.metalness = 0.04;
    matteShell.clearcoat = 0.08;
    matteShell.clearcoatRoughness = 0.72;
    matteShell.envMapIntensity = 0.78;

    let smoke: MeshPhysicalMaterial | undefined;
    const parts = helmetPartDefinitions.map((part) => {
      const root = object.getObjectByName(part.nodeName);
      const node = part.materialName
        ? root?.children.find((child) => materialName(child) === part.materialName)
        : root;

      if (!node?.parent) throw new Error(`Missing helmet part: ${part.materialName ?? part.nodeName}`);

      // An identity transform under the original parent preserves both coordinate spaces.
      // The visor's two nested primitives travel together under its original node.
      const parent = node.parent;
      const attached = parent.children.filter((child) =>
        part.attachedMaterials?.includes(materialName(child) ?? ""),
      );
      const group = new Group();
      parent.add(group);
      group.add(node, ...attached);

      return {
        group,
        node,
        travel: part.travel,
        offset: new Vector3(...part.offset),
        callout: part.callout,
        anchor: part.callout && new Vector3(...part.callout.anchor),
      };
    });

    object.traverse((node) => {
      const name = materialName(node);
      if (!(node instanceof Mesh) || !name) return;

      node.visible = name !== "Decal_R";
      node.castShadow = node.visible && name !== "Visor_Smoke";
      node.receiveShadow = node.castShadow;

      if (name === helmetParts.outerShell.materialName) node.material = matteShell;
      if (name === "Visor_Smoke" && node.material instanceof MeshPhysicalMaterial) {
        smoke = node.material.clone();
        smoke.roughness = 0.36;
        smoke.clearcoatRoughness = 0.54;
        smoke.clearcoat = Math.min(smoke.clearcoat, 0.16);
        smoke.envMapIntensity = 0.8;
        node.material = smoke;
      }
    });

    const visor = object.getObjectByName(helmetParts.visor.nodeName);
    if (!visor) throw new Error("Missing helmet visor");
    const scale = 2 / diameter;

    return {
      object, scale, center: bounds.getCenter(new Vector3()).multiplyScalar(-scale),
      parts, visor, matteShell, smoke,
      visorRestPosition: visor.position.clone(),
      visorRestRotation: visor.quaternion.clone(),
      pivot: new Vector3(...visorHinge.pivot).multiply(visor.scale),
      hingeAxis: new Vector3(...visorHinge.axis),
    };
  }, [scene]);

  useEffect(() => () => {
    model.matteShell.dispose();
    model.smoke?.dispose();
  }, [model]);

  const scratch = useMemo(() => ({
    hingeRotation: new Quaternion(),
    hingeShift: new Vector3(),
    projected: new Vector3(),
  }), []);

  const labels = useRef<{
    svg: SVGSVGElement;
    groups: Element[][];
  } | null>(null);

  const appliedFinish = useRef(matteBlack);

  useFrame(({ camera, size }) => {
    const finish = controller.current.shellColor ?? matteBlack;
    if (finish !== appliedFinish.current) {
      model.matteShell.color.set(finish);
      appliedFinish.current = finish;
    }
    const { separation, visorAngle, callouts } = controller.current.pose;

    for (const { group, travel, offset } of model.parts) {
      const progress = MathUtils.smoothstep(separation, travel[0], travel[1]);
      if (progress === 0) group.position.set(0, 0, 0);
      else group.position.copy(offset).multiplyScalar(progress);
    }

    const { visor, pivot, hingeAxis, visorRestPosition, visorRestRotation } = model;
    visor.position.copy(visorRestPosition);
    visor.quaternion.copy(visorRestRotation);
    if (visorAngle !== 0) {
      scratch.hingeRotation.setFromAxisAngle(hingeAxis, visorAngle);
      scratch.hingeShift.copy(pivot).applyQuaternion(scratch.hingeRotation).negate().add(pivot);
      visor.position.add(scratch.hingeShift.applyQuaternion(visorRestRotation));
      visor.quaternion.multiply(scratch.hingeRotation);
    }

    const svg = overlay.current;
    if (!svg) return;

    svg.style.setProperty("opacity", String(callouts));
    if (callouts <= 0) return;

    if (labels.current?.svg !== svg) {
      labels.current = { svg, groups: Array.from(svg.querySelectorAll("g"), (group) => Array.from(group.children)) };
    }

    const { width, height } = size;
    const narrowPortrait = isNarrowPortrait(width, height);
    const mobile = width < 700 || narrowPortrait;
    const copySafeBottom = Math.max(168, height * 0.25);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    let index = 0;
    for (const { anchor, callout, node } of model.parts) {
      if (!anchor || !callout) continue;

      const [line, dot, text] = labels.current.groups[index++];
      const { x, y } = node.localToWorld(scratch.projected.copy(anchor)).project(camera);
      const pointX = (x + 1) * width / 2;
      const pointY = (1 - y) * height / 2;
      const inset = mobile ? 14 : width * 0.075;
      const side = mobile ? (callout.mobileSide ?? callout.side) : callout.side;
      const labelX = mobile
        ? (side === "right" ? width - inset : inset)
        : side === "right"
          ? MathUtils.clamp(pointX + 130, width * 0.70, width - inset - 95)
          : MathUtils.clamp(pointX - 130, inset + 95, width * 0.31);
      const labelY = narrowPortrait
        ? MathUtils.clamp(pointY + callout.mobileOffsetY, copySafeBottom, height * 0.86)
        : (mobile ? (callout.mobileHeight ?? callout.height) : callout.height) * height;
      const lineY = labelY + 8;
      const elbow = side === "right"
        ? Math.min(labelX - 12, pointX + 30)
        : Math.max(labelX + 12, pointX - 30);

      line.setAttribute("points", `${labelX},${lineY} ${elbow},${lineY} ${pointX},${pointY}`);
      dot.setAttribute("cx", String(pointX));
      dot.setAttribute("cy", String(pointY));
      text.setAttribute("text-anchor", mobile ? (side === "right" ? "end" : "start") : (side === "right" ? "start" : "end"));
      text.setAttribute("x", String(labelX));
      text.setAttribute("y", String(labelY));
    }
  }, -1);

  return (
    <group position={model.center} scale={model.scale} dispose={null}>
      <primitive object={model.object} />
    </group>
  );
}
