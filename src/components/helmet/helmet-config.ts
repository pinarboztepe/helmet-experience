import type { RefObject } from "react";

export const helmetAsset = {
  file: "public/models/helmet.glb",
  url: "/models/helmet.glb",
} as const;

export type VectorTuple = readonly [number, number, number];

type HelmetPartDefinition = {
  nodeName: string;
  materialName?: string;
  attachedMaterials?: readonly string[];
  offset: VectorTuple;
  travel: readonly [start: number, end: number];
  callout?: {
    label: string;
    anchor: VectorTuple;
    side: "left" | "right";
    height: number;
    mobileHeight?: number;
    mobileOffsetY: number;
    mobileSide?: "left" | "right";
  };
};

// GLB parent-local metres. +Y is up and +Z is toward the visor.
export const helmetParts = {
  outerShell: {
    nodeName: "Helmet", materialName: "Moto_Graphic",
    attachedMaterials: ["Black_Plastic", "Dark"],
    offset: [0, 0.195, -0.15], travel: [0.04, 0.92],
    callout: { label: "Outer Shell", anchor: [0, 0.105, -0.08], side: "right", height: 0.225, mobileHeight: 0.20, mobileOffsetY: -40 },
  },
  visor: {
    nodeName: "Visor",
    offset: [0, 0.066, 0.214], travel: [0, 0.77],
    callout: { label: "Smoked Visor", anchor: [0, 0.018, 0.14], side: "left", height: 0.39, mobileHeight: 0.31, mobileOffsetY: -48 },
  },
  interiorLiner: {
    nodeName: "Helmet", materialName: "Liner",
    offset: [0, -0.14, 0.022], travel: [0.13, 0.92],
    callout: { label: "Interior Liner", anchor: [0.045, -0.068, 0.087], side: "left", height: 0.65, mobileHeight: 0.61, mobileOffsetY: 35, mobileSide: "right" },
  },
  trim: {
    nodeName: "Helmet", materialName: "Trim",
    offset: [0.235, 0.005, 0.013], travel: [0.08, 0.88],
  },
  chinStrap: {
    nodeName: "Helmet", materialName: "Strap",
    offset: [-0.105, -0.255, 0.025], travel: [0.19, 1],
    callout: { label: "Chin Strap", anchor: [-0.087, -0.109, 0.037], side: "left", height: 0.82, mobileOffsetY: 48 },
  },
  hardware: {
    nodeName: "Helmet", materialName: "Steel",
    offset: [0.145, -0.205, 0.053], travel: [0.2, 1],
    callout: { label: "Hardware", anchor: [0, -0.112, 0.076], side: "right", height: 0.82, mobileOffsetY: 64 },
  },
} as const satisfies Record<string, HelmetPartDefinition>;

export const helmetPartDefinitions: readonly HelmetPartDefinition[] = Object.values(helmetParts);

export function isNarrowPortrait(width: number, height: number) {
  return width <= 704 && width / Math.max(1, height) <= 2 / 3;
}

export const visorHinge = {
  pivot: [0, -0.00094, 0.0048],
  axis: [1, 0, 0],
} as const;

export const matteBlack = "#26272c";

export const assembledPose = {
  cameraX: 0,
  cameraY: 0.29,
  cameraZ: 4.72,
  modelX: 0.82,
  modelY: 0.025,
  rotationY: -1.03,
  separation: 0,
  visorAngle: 0,
  callouts: 0,
};

export type HelmetPose = typeof assembledPose;

export type HelmetController = RefObject<{
  pose: HelmetPose;
  shellColor?: string;
  invalidate: (() => void) | null;
}>;
