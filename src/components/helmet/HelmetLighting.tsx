import { useEffect, useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { Color, DataTexture, LinearFilter } from "three";

function makeSoftboxTexture() {
  const size = 96;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = ((2 * x + 1) / size - 1) * 0.9;
      const dy = ((2 * y + 1) / size - 1) * 1.3;
      const radius = Math.hypot(dx, dy);
      const offset = (y * size + x) * 4;
      const feather = Math.max(0, 1 - radius * radius);
      data.set([255, 255, 255, Math.round(255 * feather * feather * feather)], offset);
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
    key: new Color(2.8, 2.75, 2.65),
    fill: new Color(1.45, 1.55, 1.7),
  }), []);

  useEffect(() => () => studio.texture.dispose(), [studio]);

  return (
    <>
      <Environment frames={1} resolution={192} environmentIntensity={0.58}>
        <Lightformer form="rect" position={[-3, 4, 4]} scale={[8.5, 5.5, 1]}>
          <meshBasicMaterial map={studio.texture} color={studio.key}
            transparent depthWrite={false} toneMapped={false} />
        </Lightformer>
        <Lightformer form="rect" position={[4, 2, -2]} scale={[5.5, 7.5, 1]}>
          <meshBasicMaterial map={studio.texture} color={studio.fill}
            transparent depthWrite={false} toneMapped={false} />
        </Lightformer>
      </Environment>
      <hemisphereLight args={["#f0f2f5", "#403a3b", 1.45]} />
      <directionalLight
        color="#fff4ea"
        position={[-3, 5, 5]}
        intensity={2.15}
      />
      <directionalLight color="#e7edf8" position={[4, 1, 4]} intensity={1.25} />
      <directionalLight color="#dce5ff" position={[-2, 3, -4]} intensity={0.8} />
      <directionalLight color="#e63946" position={[4, 2.5, -3]} intensity={2.2} />
      <spotLight
        color="#e63946"
        position={[3.5, 1.8, -3.2]}
        intensity={72}
        distance={9}
        angle={0.88}
        penumbra={0.9}
        decay={2}
      />
      <directionalLight color="#f0d5d4" position={[-4, 0.5, -2]} intensity={0.55} />
      <directionalLight color="#e7e2dc" position={[2, -2, 4]} intensity={1.05} />
    </>
  );
}
