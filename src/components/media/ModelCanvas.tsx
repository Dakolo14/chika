"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Center, ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";

export type ModelCanvasProps = {
  src: string;
  background?: string;
  autoRotate?: boolean;
  /** Allow the visitor to orbit / zoom. */
  interactive?: boolean;
  shadow?: boolean;
};

function Model({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  return <primitive object={scene} />;
}

/**
 * Renders a .glb exported from Blender. Lighting is built from local
 * Lightformers so nothing is fetched from a CDN at runtime.
 */
export default function ModelCanvas({
  src,
  background,
  autoRotate = true,
  interactive = true,
  shadow = true,
}: ModelCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [2.6, 1.8, 3.2], fov: 40 }}
      style={{ width: "100%", height: "100%", background: background ?? "transparent", touchAction: "none" }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 2]} intensity={1.6} />
      <Suspense fallback={null}>
        <Bounds fit clip observe margin={1.25}>
          <Center>
            <Model src={src} />
          </Center>
        </Bounds>
        {shadow && <ContactShadows position={[0, -0.9, 0]} opacity={0.45} scale={6} blur={2.4} far={2} />}
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 3, 3]} scale={[6, 2, 1]} />
          <Lightformer intensity={1} position={[-4, 1, -2]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} color="#9ecbff" />
          <Lightformer intensity={1} position={[4, 1, -2]} rotation-y={-Math.PI / 2} scale={[4, 4, 1]} color="#ffb38a" />
        </Environment>
      </Suspense>
      <OrbitControls
        makeDefault
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        enablePan={false}
        enableZoom={interactive}
        enableRotate={interactive}
      />
    </Canvas>
  );
}
