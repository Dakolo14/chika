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
const PAPER = { w: W * 0.84, h: H * 0.78 };
const CARDINAL = "#c4161c";
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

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

/** Folder name printed onto a texture in Anton, the display face from his main site. */
function useLabelTexture(title: string, sub: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let t: THREE.CanvasTexture | null = null;
    let cancelled = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim() || "Impact, sans-serif";
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "monospace";
    Promise.all([document.fonts.load(`80px ${family}`), document.fonts.load(`26px ${mono}`)])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        const c = document.createElement("canvas");
        c.width = 640;
        c.height = 200;
        const g = c.getContext("2d")!;
        g.fillStyle = "#f3f0ea";
        g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = CARDINAL;
        g.fillRect(0, 0, 12, c.height);
        let size = 92;
        g.font = `${size}px ${family}`;
        while (g.measureText(title.toUpperCase()).width > c.width - 70 && size > 40) g.font = `${(size -= 4)}px ${family}`;
        g.fillStyle = "#0a0a0a";
        g.fillText(title.toUpperCase(), 40, 112);
        g.fillStyle = CARDINAL;
        g.font = `500 26px ${mono}`;
        g.fillText(sub, 42, 164);
        t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
      });
    return () => {
      cancelled = true;
      t?.dispose();
    };
  }, [title, sub]);
  return tex;
}

/** Loads the peek images and crops each one to cover the paper sheet. */
function usePeekTextures(urls: string[]) {
  const [texs, setTexs] = useState<(THREE.Texture | null)[]>([]);
  const key = urls.join("|");
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const loaded: THREE.Texture[] = [];
    let alive = true;
    urls.forEach((url, i) => {
      loader.load(url, (t) => {
        if (!alive) return t.dispose();
        const img = t.image as HTMLImageElement;
        const imgAspect = img.width / img.height, paperAspect = PAPER.w / PAPER.h;
        if (imgAspect > paperAspect) {
          t.repeat.set(paperAspect / imgAspect, 1);
          t.offset.set((1 - t.repeat.x) / 2, 0);
        } else {
          t.repeat.set(1, imgAspect / paperAspect);
          t.offset.set(0, (1 - t.repeat.y) / 2);
        }
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        loaded.push(t);
        setTexs((prev) => {
          const next = [...prev];
          next[i] = t;
          return next;
        });
      });
    });
    return () => {
      alive = false;
      loaded.forEach((t) => t.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return texs;
}

const panelGeo = (h: number, tab: boolean) =>
  new THREE.ExtrudeGeometry(panelShape(W, h, tab), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 });

function FolderMesh({ folder, position, active, dim, index, onHover, onOpen }: {
  folder: Folder;
  position: [number, number, number];
  active: boolean;
  dim: boolean;
  index: number;
} & Pick<Props, "onHover" | "onOpen">) {
  const root = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const papers = useRef<(THREE.Mesh | null)[]>([]);

  const back = useMemo(() => panelGeo(H, true), []);
  const frontGeo = useMemo(() => panelGeo(H * 0.88, false), []);
  const label = useLabelTexture(folder.name, `${String(folder.items.length).padStart(2, "0")} ${folder.items.length === 1 ? "FILE" : "FILES"}`);
  const peeks = usePeekTextures(folder.peek);
  const sheetCount = Math.max(2, Math.min(3, folder.peek.length || 2));

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = 1 - Math.pow(0.0004, dt);
    const intro = ease((t - 0.35 - index * 0.09) / 0.9);
    const g = root.current;
    if (g) {
      const swayY = Math.sin(t * 0.45 + index) * 0.16;
      const lookY = state.pointer.x * 0.25 - g.position.x * 0.04;
      g.rotation.y += ((active ? lookY : swayY) - g.rotation.y) * k;
      g.rotation.x += ((active ? -state.pointer.y * 0.12 : 0) - g.rotation.x) * k;
      g.position.y = position[1] + Math.sin(t * 0.7 + index * 1.7) * 0.05 - (1 - intro) * 1.4;
      g.position.z += (position[2] + (active ? 0.35 : 0) - g.position.z) * k;
      const sc = intro * (active ? 1.04 : 1);
      g.scale.setScalar(g.scale.x + (sc - g.scale.x) * Math.min(1, k * 1.4));
    }
    if (front.current) front.current.rotation.x += ((active ? -0.3 : -0.03) - front.current.rotation.x) * k;
    papers.current.forEach((p, i) => {
      if (!p) return;
      const up = active ? 0.15 + i * 0.08 : 0;
      p.position.y += (H * 0.46 + i * 0.015 + up - p.position.y) * k;
      p.rotation.z += ((active ? (i - (sheetCount - 1) / 2) * 0.07 : (i - 1) * 0.015) - p.rotation.z) * k;
    });
    const f = dim ? 0.28 : 1;
    // Dim the whole folder when another one has focus; each material remembers its own colour.
    g?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (!m?.color || !(o as THREE.Mesh).visible) return;
      m.userData.base ??= m.color.clone();
      m.color.lerp(tmp.copy(m.userData.base).multiplyScalar(f), k * 0.8);
      if ("envMapIntensity" in m) m.envMapIntensity += ((dim ? 0.15 : 1) - m.envMapIntensity) * k * 0.8;
    });
  });

  return (
    <group
      ref={root}
      position={position}
      scale={0}
      onPointerOver={(e) => { e.stopPropagation(); onHover(folder.id); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
      onClick={(e) => { e.stopPropagation(); onOpen(folder); }}
    >
      <group position={[0, -H / 2, 0]}>
        <mesh geometry={back} position={[0, 0, -0.06]}>
          <meshStandardMaterial color="#d8d3c9" roughness={0.62} metalness={0.02} />
        </mesh>
        {/* sheets inside: his actual work, fanning out on hover */}
        {Array.from({ length: sheetCount }).map((_, i) => {
          const tex = peeks[sheetCount - 1 - i] ?? null;
          return (
            <mesh key={i} ref={(m) => { papers.current[i] = m; }} position={[(i - (sheetCount - 1) / 2) * 0.05, H * 0.46, -0.035 + i * 0.012]}>
              <planeGeometry args={[PAPER.w, PAPER.h]} />
              <meshStandardMaterial key={tex ? tex.uuid : "blank"} map={tex} color={tex ? "#ffffff" : i === sheetCount - 1 ? "#fbfaf7" : "#e8e4dc"} roughness={0.85} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
        {/* front flap hinged at the bottom edge */}
        <group ref={front} position={[0, 0, 0.03]}>
          <mesh geometry={frontGeo}>
            <meshStandardMaterial color="#ebe7df" roughness={0.58} />
          </mesh>
          {label && (
            <mesh position={[-W * 0.1, H * 0.2, 0.046]}>
              <planeGeometry args={[W * 0.66, W * 0.66 * (200 / 640)]} />
              <meshBasicMaterial map={label} toneMapped={false} />
            </mesh>
          )}
        </group>
      </group>
      {/* generous invisible hit area */}
      <mesh visible={false}>
        <boxGeometry args={[W * 1.1, H * 1.35, 0.6]} />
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
    const gx = narrow ? 1.85 : 2.45, gy = narrow ? 1.8 : 1.95;
    return folders.map((_, i): [number, number, number] => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = (c - (cols - 1) / 2) * gx;
      return [x, ((rows - 1) / 2 - r) * gy + (narrow ? 0.45 : 0.2), -Math.abs(x) * 0.2];
    });
  }, [folders, narrow]);
  const camZ = narrow ? 10.2 : 7;

  return (
    <Canvas dpr={[1, 2]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 0, camZ], fov: 45 }} style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 6]} intensity={1.5} />
      <directionalLight position={[-4, -2, 3]} intensity={0.35} color="#ffd9c7" />
      {/* cardinal glow from below, tying the folders to the wallpaper */}
      <pointLight position={[0, -4.5, 2]} intensity={14} distance={10} color={CARDINAL} />
      {folders.map((f, i) => (
        <FolderMesh
          key={f.id}
          folder={f}
          index={i}
          position={layout[i]}
          active={hovered === f.id}
          dim={hovered !== null && hovered !== f.id}
          onHover={onHover}
          onOpen={onOpen}
        />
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
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.035;
    camera.position.y += (pointer.y * 0.45 - camera.position.y) * 0.035;
    camera.lookAt(0, 0, 0);
  });
  return null;
}
