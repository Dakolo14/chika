"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Environment, Float, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Item } from "@/lib/content";

type Props = {
  items: Item[];
  hovered: string | null;
  onHover: (id: string | null) => void;
  onOpen: (item: Item) => void;
};

function GlbObject({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  const clone = useMemo(() => scene.clone(true), [scene]);
  return (
    <Center>
      <primitive object={clone} scale={0.55} />
    </Center>
  );
}

function VideoPlane({ src }: { src: string }) {
  // Built by hand (not suspending) so a slow video never blocks the rest of the scene.
  const [tex, setTex] = useState<THREE.VideoTexture | null>(null);
  useEffect(() => {
    const v = document.createElement("video");
    Object.assign(v, { src, muted: true, loop: true, playsInline: true, crossOrigin: "anonymous" });
    v.play().catch(() => {});
    const t = new THREE.VideoTexture(v);
    t.colorSpace = THREE.SRGBColorSpace;
    const ready = setTimeout(() => setTex(t), 0);
    return () => {
      clearTimeout(ready);
      v.pause();
      v.removeAttribute("src");
      t.dispose();
    };
  }, [src]);
  return (
    <mesh>
      <planeGeometry args={[1.3, 0.73]} />
      <meshBasicMaterial map={tex} color={tex ? "#fff" : "#222"} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Primitive({ kind }: { kind: Item["kind"] }) {
  if (kind === "gallery")
    return (
      <group>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[i * 0.12 - 0.12, i * 0.08, -i * 0.12]} rotation={[0, 0.3, 0]}>
            <planeGeometry args={[0.7, 0.9]} />
            <meshStandardMaterial color={["#ff5a36", "#0fd1c4", "#f5e6c8"][i]} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    );
  const geo =
    kind === "about" ? <icosahedronGeometry args={[0.42, 0]} /> : kind === "contact" ? <torusGeometry args={[0.32, 0.1, 16, 48]} /> : <octahedronGeometry args={[0.38]} />;
  return (
    <mesh>
      {geo}
      <meshStandardMaterial color="#ffffff" wireframe={kind !== "contact"} metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

function Node({ item, position, active, onHover, onOpen }: { item: Item; position: [number, number, number]; active: boolean } & Pick<Props, "onHover" | "onOpen">) {
  const ref = useRef<THREE.Group>(null);
  const [over, setOver] = useState(false);
  const lit = over || active;
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * (lit ? 1.4 : 0.25);
    const t = lit ? 1.25 : 1;
    ref.current.scale.lerp(new THREE.Vector3(t, t, t), 0.12);
  });
  const videoSrc = item.kind === "video" ? (item.src!.endsWith(".mp4") ? item.src! : "/video/loop-a.mp4") : null;
  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
      <group
        ref={ref}
        position={position}
        onPointerOver={(e) => { e.stopPropagation(); setOver(true); onHover(item.id); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setOver(false); onHover(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onOpen(item); }}
      >
        {item.kind === "model" ? <GlbObject src={item.src!} /> : videoSrc ? <VideoPlane src={videoSrc} /> : <Primitive kind={item.kind} />}
        {/* invisible hit area so small/wireframe objects are easy to click */}
        <mesh visible={false}>
          <sphereGeometry args={[0.7, 8, 8]} />
        </mesh>
      </group>
    </Float>
  );
}

function Rig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene({ items, hovered, onHover, onOpen }: Props) {
  // Spread items over a gentle arc of rows.
  // Portrait screens get a 2-column stack and a camera pulled further back.
  const [narrow] = useState(() => typeof window !== "undefined" && window.innerWidth < window.innerHeight);
  const layout = useMemo(() => {
    const cols = narrow ? 2 : 4;
    const gapY = narrow ? 1.7 : 2.1;
    const rows = Math.ceil(items.length / cols);
    return items.map((_, i): [number, number, number] => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = (c - (cols - 1) / 2) * (narrow ? 1.9 : 2.1) + (r % 2 && !narrow ? 0.6 : 0);
      const y = ((rows - 1) / 2 - r) * gapY;
      return [x, y, -Math.abs(x) * 0.35];
    });
  }, [items, narrow]);
  const camZ = narrow ? 15 : 8.5;

  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, camZ], fov: 45 }} style={{ position: "absolute", inset: 0 }}>
      <color attach="background" args={["#000"]} />
      <fog attach="fog" args={["#000", camZ - 0.5, camZ + 8]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} />
      <Suspense fallback={null}>
        {items.map((item, i) => (
          <Suspense key={item.id} fallback={null}>
            <Node item={item} position={layout[i]} active={hovered === item.id} onHover={onHover} onOpen={onOpen} />
          </Suspense>
        ))}
        <Environment resolution={128}>
          <Lightformer intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer intensity={1} position={[-5, 0, 0]} rotation-y={Math.PI / 2} scale={[6, 6, 1]} />
        </Environment>
      </Suspense>
      <Rig />
    </Canvas>
  );
}
