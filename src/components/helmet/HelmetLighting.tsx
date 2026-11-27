import { useEffect, useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { AdditiveBlending, Color, DataTexture, LinearFilter } from "three";

function makeSoftboxTexture() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot((2 * x + 1) / size - 1, (2 * y + 1) / size - 1);
      const offset = (y * size + x) * 4;
      data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - radius * radius) ** 2)], offset);
    }
  }

  const texture = new DataTexture(data, size, size);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function HelmetLighting() {
  const studio = useMemo(() => ({
    texture: makeSoftboxTexture(),
    key: new Color(4.5, 4.45, 4.35),
    fill: new Color(1.6, 1.75, 2),
  }), []);

  useEffect(() => () => studio.texture.dispose(), [studio]);

  return (
    <>
      <Environment frames={1} resolution={128} environmentIntensity={0.9}>
        <Lightformer form="rect" position={[-3, 4, 4]} scale={[7, 3.75, 1]}>
          <meshBasicMaterial map={studio.texture} color={studio.key}
            transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </Lightformer>
        <Lightformer form="rect" position={[4, 2, -2]} scale={[3.5, 6, 1]}>
          <meshBasicMaterial map={studio.texture} color={studio.fill}
            transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </Lightformer>
      </Environment>
      <hemisphereLight args={["#f0f2f5", "#544852", 1.65]} />
      <directionalLight
        color="#fff4ea"
        position={[-3, 5, 5]}
        intensity={2.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.015}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.1}
        shadow-camera-far={14}
      />
      <directionalLight color="#e7edf8" position={[4, 1, 4]} intensity={1.65} />
      <directionalLight color="#dce5ff" position={[-2, 3, -4]} intensity={1.15} />
      <directionalLight color="#e63946" position={[3, 1, -4]} intensity={0.85} />
    </>
  );
}
