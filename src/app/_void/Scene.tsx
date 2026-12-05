"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
const PAPER = { w: W * 0.86, h: H * 0.8 };
const FOV = 40;
/** Screen space (px) kept clear for the menu bar and the dock/caption. */
const RESERVE = { top: 40, bottom: 130 };
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Rounded rectangle, optionally with a file tab on the top-left. */
function panelShape(w: number, h: number, tab: boolean) {
  const r = 0.07;
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = 0, x1 = w / 2, y1 = h;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  if (tab) {
    const tw = w * 0.36, th = 0.14;
    s.lineTo(x0 + tw + 0.1, y1);
    s.bezierCurveTo(x0 + tw + 0.02, y1, x0 + tw, y1 + th, x0 + tw - 0.1, y1 + th);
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

const panelGeo = (h: number, tab: boolean, depth = 0.03) =>
  new THREE.ExtrudeGeometry(panelShape(W, h, tab), { depth, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 12 });

/** Crop a texture so it covers the paper sheet like CSS background-size: cover. */
function cover(t: THREE.Texture, w: number, h: number) {
  const a = w / h, p = PAPER.w / PAPER.h;
  if (a > p) {
    t.repeat.set(p / a, 1);
    t.offset.set((1 - t.repeat.x) / 2, 0);
  } else {
    t.repeat.set(1, a / p);
    t.offset.set(0, (1 - t.repeat.y) / 2);
  }
  t.colorSpace = THREE.SRGBColorSpace;
}

/** Folder name printed in white Anton on a transparent texture, sitting on the glass. */
function useLabelTexture(title: string, sub: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let t: THREE.CanvasTexture | null = null;
    let cancelled = false;
    const css = getComputedStyle(document.documentElement);
    const family = css.getPropertyValue("--font-anton").trim() || "Impact, sans-serif";
    const mono = css.getPropertyValue("--font-geist-mono").trim() || "monospace";
    Promise.all([document.fonts.load(`80px ${family}`), document.fonts.load(`26px ${mono}`)])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        const c = document.createElement("canvas");
        c.width = 768;
        c.height = 240;
        const g = c.getContext("2d")!;
        let size = 112;
        g.font = `${size}px ${family}`;
        while (g.measureText(title.toUpperCase()).width > c.width - 20 && size > 48) g.font = `${(size -= 4)}px ${family}`;
        g.fillStyle = "#ffffff";
        g.shadowColor = "#0006";
        g.shadowBlur = 12;
        g.fillText(title.toUpperCase(), 6, 120);
        g.shadowBlur = 0;
        g.font = `500 28px ${mono}`;
        g.fillStyle = "#ffffffb3";
        g.fillText(sub, 8, 184);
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
    key.split("|").filter(Boolean).forEach((url, i) => {
      loader.load(url, (t) => {
        if (!alive) return t.dispose();
        const img = t.image as HTMLImageElement;
        cover(t, img.width, img.height);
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
  }, [key]);
  return texs;
}

/** A muted looping video as a texture; it only plays while `playing` is true. */
function useVideoTexture(src: string | undefined, playing: boolean) {
  const [state, setState] = useState<{ tex: THREE.VideoTexture; video: HTMLVideoElement } | null>(null);
  useEffect(() => {
    if (!src) return;
    const video = document.createElement("video");
    Object.assign(video, { src, muted: true, loop: true, playsInline: true, preload: "auto", crossOrigin: "anonymous" });
    const tex = new THREE.VideoTexture(video);
    const ready = () => {
      cover(tex, video.videoWidth, video.videoHeight);
      setState({ tex, video });
    };
    video.addEventListener("loadedmetadata", ready, { once: true });
    video.load();
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      tex.dispose();
    };
  }, [src]);
  useEffect(() => {
    if (!state) return;
    if (playing) state.video.play().catch(() => undefined);
    else state.video.pause();
  }, [state, playing]);
  return state?.tex ?? null;
}

function FolderMesh({ folder, position, active, receded, index, onHover, onOpen }: {
  folder: Folder;
  position: [number, number, number];
  active: boolean;
  receded: boolean;
  index: number;
} & Pick<Props, "onHover" | "onOpen">) {
  const root = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const papers = useRef<(THREE.Mesh | null)[]>([]);
  const glow = useRef<THREE.MeshBasicMaterial>(null);

  const back = useMemo(() => panelGeo(H, true, 0.04), []);
  const frontGeo = useMemo(() => panelGeo(H * 0.86, false, 0.05), []);
  const label = useLabelTexture(folder.name, `${String(folder.items.length).padStart(2, "0")} ${folder.items.length === 1 ? "FILE" : "FILES"} ✶`);
  const peeks = usePeekTextures(folder.peek);
  const video = useVideoTexture(folder.video, active);
  const sheetCount = Math.max(2, Math.min(3, folder.peek.length || 2));

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = 1 - Math.pow(0.0005, dt);
    const intro = ease((t - 0.3 - index * 0.08) / 0.9);
    const g = root.current;
    if (g) {
      const swayY = Math.sin(t * 0.45 + index) * 0.14;
      g.rotation.y += ((active ? state.pointer.x * 0.3 : swayY) - g.rotation.y) * k;
      g.rotation.x += ((active ? -state.pointer.y * 0.15 : 0) - g.rotation.x) * k;
      g.position.y = position[1] + Math.sin(t * 0.7 + index * 1.7) * 0.05 - (1 - intro) * 1.4;
      g.position.z += (position[2] + (active ? 0.4 : receded ? -0.5 : 0) - g.position.z) * k;
      // Edge folders drift slightly inward when they come forward, so they stay on screen.
      g.position.x += (position[0] * (active ? 0.9 : 1) - g.position.x) * k;
      const sc = intro * (active ? 1.03 : receded ? 0.94 : 1);
      g.scale.setScalar(g.scale.x + (sc - g.scale.x) * Math.min(1, k * 1.4));
    }
    if (front.current) front.current.rotation.x += ((active ? -0.34 : -0.04) - front.current.rotation.x) * k;
    papers.current.forEach((p, i) => {
      if (!p) return;
      const up = active ? 0.3 + i * 0.13 : 0.04 + i * 0.02;
      p.position.y += (H * 0.44 + up - p.position.y) * k;
      p.rotation.z += ((active ? (i - (sheetCount - 1) / 2) * 0.09 : (i - 1) * 0.02) - p.rotation.z) * k;
    });
    if (glow.current) glow.current.opacity += ((active ? 0.55 : 0) - glow.current.opacity) * k;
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
        {/* red halo behind the folder when it has focus */}
        <mesh position={[0, H * 0.55, -0.3]}>
          <planeGeometry args={[W * 2.2, H * 2.2]} />
          <meshBasicMaterial ref={glow} map={haloTexture()} color="#ff2a2a" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        {/* glossy cardinal back panel with the tab */}
        <mesh geometry={back} position={[0, 0, -0.08]}>
          <meshPhysicalMaterial color="#a50e14" roughness={0.32} metalness={0.1} clearcoat={1} clearcoatRoughness={0.18} />
        </mesh>
        {/* his work inside, fanning out on hover */}
        {Array.from({ length: sheetCount }).map((_, i) => {
          const top = i === sheetCount - 1;
          const tex = (top && active && video) || peeks[sheetCount - 1 - i] || null;
          return (
            <mesh key={i} ref={(m) => { papers.current[i] = m; }} position={[(i - (sheetCount - 1) / 2) * 0.06, H * 0.44, -0.014 + i * 0.01]}>
              <planeGeometry args={[PAPER.w, PAPER.h]} />
              <meshStandardMaterial key={tex ? tex.uuid : "blank"} map={tex} color={tex ? "#ffffff" : "#f2efe9"} roughness={0.75} side={THREE.DoubleSide} toneMapped={!tex} />
            </mesh>
          );
        })}
        {/* frosted glass front flap, hinged at the bottom; the work shows through it */}
        <group ref={front} position={[0, 0, 0.03]}>
          <mesh geometry={frontGeo}>
            <meshPhysicalMaterial
              color="#ffffff"
              transmission={1}
              thickness={0.35}
              roughness={0.32}
              ior={1.4}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.25}
              attenuationColor="#ffd6d6"
              attenuationDistance={2}
            />
          </mesh>
          {label && (
            <mesh position={[-W * 0.08, H * 0.2, 0.07]}>
              <planeGeometry args={[W * 0.76, W * 0.76 * (240 / 768)]} />
              <meshBasicMaterial map={label} transparent toneMapped={false} depthWrite={false} />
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

let halo: THREE.CanvasTexture | null = null;
/** Soft radial gradient shared by every folder's glow. */
function haloTexture() {
  if (halo || typeof document === "undefined") return halo;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "#ffffffaa");
  r.addColorStop(0.45, "#ffffff33");
  r.addColorStop(1, "#ffffff00");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  halo = new THREE.CanvasTexture(c);
  return halo;
}

/** Lays the folders out for the current screen and moves the camera so the grid always fits. */
function Desk({ folders, hovered, onHover, onOpen }: Props) {
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const { layout, camZ, shiftY } = useMemo(() => {
    const cols = aspect < 0.85 ? 2 : 3;
    const rows = Math.ceil(folders.length / cols);
    const gx = cols === 2 ? 1.78 : 2.35, gy = cols === 2 ? 1.72 : 1.85;
    const halfW = ((cols - 1) / 2) * gx + W * 0.62;
    const halfH = ((rows - 1) / 2) * gy + H * 0.8;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const usable = Math.max(0.4, (size.height - RESERVE.top - RESERVE.bottom) / size.height);
    const z = Math.max(halfH / (tan * usable), halfW / (tan * aspect * 0.94), 5.5);
    // Centre the grid in the space between the menu bar and the dock.
    const shift = (((RESERVE.bottom - RESERVE.top) / 2) / size.height) * 2 * z * tan;
    const pos = folders.map((_, i): [number, number, number] => {
      const c = i % cols, r = Math.floor(i / cols);
      return [(c - (cols - 1) / 2) * gx, ((rows - 1) / 2 - r) * gy, 0];
    });
    return { layout: pos, camZ: z, shiftY: shift };
  }, [folders, aspect, size.height]);

  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.035;
    camera.position.y += (pointer.y * 0.4 - shiftY - camera.position.y) * 0.035;
    camera.position.z += (camZ - camera.position.z) * 0.08;
    camera.lookAt(0, -shiftY, 0);
  });

  return (
    <>
      {folders.map((f, i) => (
        <FolderMesh
          key={f.id}
          folder={f}
          index={i}
          position={layout[i]}
          active={hovered === f.id}
          receded={hovered !== null && hovered !== f.id}
          onHover={onHover}
          onOpen={onOpen}
        />
      ))}
    </>
  );
}

export default function Scene(props: Props) {
  return (
    <Canvas dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }} camera={{ position: [0, 0, 9], fov: FOV }} style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <directionalLight position={[-4, -2, 3]} intensity={0.5} color="#ffd9c7" />
      <pointLight position={[0, -4.5, 2]} intensity={12} distance={10} color="#c4161c" />
      <Desk {...props} />
      <Environment resolution={256}>
        <Lightformer intensity={2.4} position={[0, 4, 4]} scale={[10, 2, 1]} />
        <Lightformer intensity={1} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer intensity={0.8} color="#ff4a4a" position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      </Environment>
    </Canvas>
  );
}
