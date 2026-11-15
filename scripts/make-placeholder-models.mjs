// Generates placeholder .glb files so the GLB loading path is exercised.
// Replace public/models/*.glb with Chika's real Blender exports (File > Export > glTF 2.0, .glb).
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";

// Minimal FileReader polyfill for GLTFExporter in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = "data:application/octet-stream;base64," + Buffer.from(b).toString("base64"); this.onloadend?.(); }); }
};

const mat = (color, metalness = 0.3, roughness = 0.4) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

function sculpture() {
  const g = new THREE.Group(); g.name = "Sculpture";
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.24, 220, 32, 2, 3), mat(0xd9d4c7, 0.6, 0.25));
  knot.position.y = 1.1; g.add(knot);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.25, 48), mat(0x222222, 0.1, 0.8));
  g.add(base); return g;
}
function figure() {
  const g = new THREE.Group(); g.name = "Figure";
  const m = mat(0xff4f2e, 0.1, 0.5);
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), m); head.position.y = 1.7;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.8, 8, 16), m); body.position.y = 0.95;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.04, 16, 96), mat(0xffffff, 1, 0.1));
  ring.position.y = 1.1; ring.rotation.x = Math.PI / 2.4;
  g.add(head, body, ring); return g;
}
function object3() {
  const g = new THREE.Group(); g.name = "Object";
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), mat(new THREE.Color().setHSL(0.55 + i * 0.05, 0.6, 0.55), 0.2, 0.3));
    const a = (i / 7) * Math.PI * 2; c.position.set(Math.cos(a) * 0.8, 0.9 + Math.sin(a * 2) * 0.3, Math.sin(a) * 0.8);
    c.rotation.set(a, a * 0.5, 0); g.add(c);
  }
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.4), mat(0x111111, 0.9, 0.2)); core.position.y = 0.9; g.add(core);
  return g;
}

const exporter = new GLTFExporter();
for (const [name, make] of [["sculpture", sculpture], ["figure", figure], ["object", object3]]) {
  const scene = new THREE.Scene(); scene.add(make());
  const glb = await exporter.parseAsync(scene, { binary: true });
  writeFileSync(new URL(`../public/models/${name}.glb`, import.meta.url), Buffer.from(glb));
  console.log("wrote", name, glb.byteLength, "bytes");
}
