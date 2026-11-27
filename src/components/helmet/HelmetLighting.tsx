import { Environment, Lightformer } from "@react-three/drei";

export function HelmetLighting() {
  return (
    <>
      <Environment frames={1} resolution={128} environmentIntensity={0.82}>
        <Lightformer form="rect" position={[-3, 4, 4]} scale={[5, 2.5, 1]} target={[0, 0, 0]} intensity={3.4} />
        <Lightformer form="rect" position={[3, 1, -4]} scale={[2, 4, 1]} target={[0, 0, 0]} color="#e63946" intensity={1.45} />
      </Environment>
      <hemisphereLight args={["#e5e9ef", "#403437", 1.2]} />
      <directionalLight
        color="#f5f5f5"
        position={[-3, 4, 5]}
        intensity={2.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.015}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
        shadow-camera-near={0.1}
        shadow-camera-far={12}
      />
      <directionalLight color="#e63946" position={[2, 1.5, -3]} intensity={1.95} />
      <directionalLight color="#d3def2" position={[3, 0, 2]} intensity={0.95} />
    </>
  );
}
