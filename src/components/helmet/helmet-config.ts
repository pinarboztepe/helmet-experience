import type { RefObject } from "react";

export const helmetAsset = {
  file: "public/models/helmet.glb",
  url: "/models/helmet.glb",
} as const;

export const helmetParts = [
  "outerShell",
  "visor",
  "epsLiner",
  "trim",
  "interiorPadding",
  "ventilation",
  "chinStrap",
] as const;

export type HelmetPart = (typeof helmetParts)[number];
export type VectorTuple = readonly [number, number, number];

export type HelmetPartTarget = {
  nodeName: string;
  materialName?: string;
  offset?: VectorTuple;
  rotation?: VectorTuple;
  scale?: VectorTuple;
};

export type HelmetMeshMapping = Record<HelmetPart, readonly HelmetPartTarget[]>;

export const helmetMeshMapping: HelmetMeshMapping = {
  outerShell: [{ nodeName: "Helmet", materialName: "Moto_Graphic" }],
  visor: [{ nodeName: "Visor" }],
  epsLiner: [],
  trim: [{ nodeName: "Helmet", materialName: "Trim" }],
  interiorPadding: [{ nodeName: "Helmet", materialName: "Liner" }],
  ventilation: [
    { nodeName: "Helmet", materialName: "Black_Plastic" },
    { nodeName: "Helmet", materialName: "Dark" },
  ],
  chinStrap: [
    { nodeName: "Helmet", materialName: "Strap" },
    { nodeName: "Helmet", materialName: "Steel" },
  ],
};

// Centre of the mirrored side hardware, measured in Visor-local coordinates.
export const visorHinge = {
  nodeName: "Visor",
  pivot: [0, -0.00094, 0.0048],
  axis: [1, 0, 0],
} as const;

export const assembledPose = {
  cameraX: 0,
  cameraY: 0.2,
  cameraZ: 4.18,
  modelX: 0.30,
  modelY: 0,
  rotationY: -0.58,
  separation: 0,
  visorAngle: 0,
};

export type HelmetPose = typeof assembledPose;

export type HelmetController = RefObject<{
  pose: HelmetPose;
  invalidate: (() => void) | null;
}>;
