"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { Folder } from "./folders";

type Props = {
  folders: Folder[];
  hovered: string | null;
  onHover: (id: string | null) => void;
  onOpen: (folder: Folder) => void;
};

const W = 1.5;
const H = 1.05;

/** Rounded rectangle, optionally with a file tab on the top-left. */
function panelShape(w: number, h: number, tab: boolean) {
  const r = 0.06;
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = 0, x1 = w / 2, y1 = h;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  if (tab) {
    const tw = w * 0.38, th = 0.13;
    s.lineTo(x0 + tw + 0.08, y1);
    s.quadraticCurveTo(x0 + tw, y1, x0 + tw - 0.04, y1 + th * 0.6);
    s.quadraticCurveTo(x0 + tw - 0.08, y1 + th, x0 + tw - 0.14, y1 + th);
    s.lineTo(x0 + r, y1 + th);
    s.quadraticCurveTo(x0, y1 + th, x0, y1 + th - r);
  } else {
    s.lineTo(x0 + r, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - r);
  }
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

/** Folder name printed onto a texture (no font download needed). */
function useLabelTexture(title: string, sub: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f4f2ee";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#0a0a0a";
    g.font = "600 56px ui-monospace, Menlo, monospace";
    g.fillText(title.toUpperCase(), 28, 78);
    g.fillStyle = "#ff3b1f";
    g.font = "28px ui-monospace, Menlo, monospace";
    g.fillText(sub, 28, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const ready = setTimeout(() => setTex(t), 0);
    return () => {
      clearTimeout(ready);
      t.dispose();
    };
  }, [title, sub]);
  return tex;
}

function FolderMesh({ folder, position, active, index, onHover, onOpen }: {
  folder: Folder;
  position: [number, number, number];
  active: boolean;
  index: number;
} & Pick<Props, "onHover" | "onOpen">) {
  const root = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const papers = useRef<THREE.Group>(null);
  const [over, setOver] = useState(false);
  const lit = over || active;

  const back = useMemo(() => new THREE.ExtrudeGeometry(panelShape(W, H, true), { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 8 }), []);
  const frontGeo = useMemo(() => new THREE.ExtrudeGeometry(panelShape(W, H * 0.9, false), { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 8 }), []);
  const count = Math.min(3, Math.max(1, folder.items.length));
  const label = useLabelTexture(folder.name, `${folder.items.length} item${folder.items.length === 1 ? "" : "s"}`);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = 1 - Math.pow(0.001, dt);
    if (root.current) {
      const targetY = lit ? 0 : Math.sin(t * 0.5 + index) * 0.35;
      root.current.rotation.y += (targetY - root.current.rotation.y) * k;
      root.current.position.y = position[1] + Math.sin(t * 0.8 + index * 1.7) * 0.08;
      const sc = lit ? 1.12 : 1;
      root.current.scale.lerp(new THREE.Vector3(sc, sc, sc), k);
    }
    if (front.current) front.current.rotation.x += ((lit ? -0.55 : -0.06) - front.current.rotation.x) * k;
    if (papers.current) papers.current.position.y += ((lit ? 0.22 : 0) - papers.current.position.y) * k;
  });

  return (
    <group
      ref={root}
      position={position}
      onPointerOver={(e) => { e.stopPropagation(); setOver(true); onHover(folder.id); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setOver(false); onHover(null); document.body.style.cursor = ""; }}
      onClick={(e) => { e.stopPropagation(); onOpen(folder); }}
    >
      <group position={[0, -H / 2, 0]}>
        {/* back panel with tab */}
        <mesh geometry={back} position={[0, 0, -0.06]}>
          <meshStandardMaterial color={lit ? "#ff3b1f" : "#cfcac0"} roughness={0.55} metalness={0.05} />
        </mesh>
        {/* sheets inside */}
        <group ref={papers}>
          {Array.from({ length: count }).map((_, i) => (
            <mesh key={i} position={[(i - (count - 1) / 2) * 0.06, H * 0.48 + i * 0.03, -0.02 + i * 0.012]} rotation={[0, 0, (i - 1) * 0.04]}>
              <planeGeometry args={[W * 0.86, H * 0.86]} />
              <meshStandardMaterial color={i === count - 1 ? "#ffffff" : "#e9e6df"} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
        {/* front flap hinged at the bottom edge */}
        <group ref={front} position={[0, 0, 0.03]}>
          <mesh geometry={frontGeo}>
            <meshStandardMaterial color="#e6e1d6" roughness={0.6} />
          </mesh>
          {label && (
            <mesh position={[-W * 0.12, H * 0.2, 0.045]}>
              <planeGeometry args={[W * 0.62, W * 0.62 * (160 / 512)]} />
              <meshBasicMaterial map={label} toneMapped={false} />
            </mesh>
          )}
        </group>
      </group>
      {/* generous invisible hit area */}
      <mesh visible={false}>
        <boxGeometry args={[W * 1.1, H * 1.3, 0.6]} />
      </mesh>
    </group>
  );
}

export default function Scene({ folders, hovered, onHover, onOpen }: Props) {
  // Portrait screens get a 2-column stack and a camera pulled further back.
  const [narrow] = useState(() => typeof window !== "undefined" && window.innerWidth < window.innerHeight);
  const layout = useMemo(() => {
    const cols = narrow ? 2 : 3;
    const rows = Math.ceil(folders.length / cols);
    const gx = narrow ? 1.9 : 2.4, gy = narrow ? 1.75 : 1.9;
    return folders.map((_, i): [number, number, number] => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = (c - (cols - 1) / 2) * gx;
      return [x, ((rows - 1) / 2 - r) * gy + (narrow ? 0.35 : 0.15), -Math.abs(x) * 0.25];
    });
  }, [folders, narrow]);
  const camZ = narrow ? 10 : 7;

  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, camZ], fov: 45 }} style={{ position: "absolute", inset: 0 }}>
      <color attach="background" args={["#000"]} />
      <fog attach="fog" args={["#000", camZ, camZ + 8]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 6]} intensity={1.4} />
      <directionalLight position={[-4, -2, 3]} intensity={0.4} color="#9ecbff" />
      {folders.map((f, i) => (
        <FolderMesh key={f.id} folder={f} index={i} position={layout[i]} active={hovered === f.id} onHover={onHover} onOpen={onOpen} />
      ))}
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer intensity={0.8} position={[-5, 0, 0]} rotation-y={Math.PI / 2} scale={[6, 6, 1]} />
      </Environment>
      <Rig />
    </Canvas>
  );
}

function Rig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.9 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.6 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}
