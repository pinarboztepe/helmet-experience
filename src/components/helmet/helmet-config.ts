import type { RefObject } from "react";

export const helmetAsset = {
  file: "public/models/helmet.glb",
  url: "/models/helmet.glb",
} as const;

export const helmetParts = [
  "outerShell",
  "visor",
  "epsLiner",
  "interiorPadding",
  "ventilation",
  "chinStrap",
] as const;

export type HelmetPart = (typeof helmetParts)[number];
export type VectorTuple = readonly [number, number, number];

export type HelmetPartTarget = {
  nodeName: string;
  offset?: VectorTuple;
  rotation?: VectorTuple;
  scale?: VectorTuple;
};

export type HelmetMeshMapping = Record<HelmetPart, readonly HelmetPartTarget[]>;

// Populate with unique node names from the licensed GLB after delivery.
export const helmetMeshMapping: HelmetMeshMapping = {
  outerShell: [],
  visor: [],
  epsLiner: [],
  interiorPadding: [],
  ventilation: [],
  chinStrap: [],
};

export const assembledPose = {
  cameraX: 0,
  cameraY: 0.2,
  cameraZ: 4.7,
  modelX: 0,
  modelY: 0,
  rotationY: -0.32,
  separation: 0,
};

export type HelmetPose = typeof assembledPose;

export type HelmetController = RefObject<{
  pose: HelmetPose;
  invalidate: (() => void) | null;
}>;
