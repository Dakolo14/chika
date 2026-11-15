import Link from "next/link";
import s from "./page.module.css";

const concepts = [
  {
    href: "/concept-1",
    name: "Void (3D Desktop)",
    pitch:
      "Inspired by awge.com/artists. A black desktop of floating 3D folders (About Me, 3D Work, Films, Stills, Links, Contact). Hover one and it opens a crack; click it and its contents open in a stark window.",
    swatch: (
      <div style={{ position: "absolute", inset: 0, background: "#000", display: "grid", placeItems: "center" }}>
        <div style={{ position: "relative", width: 96, height: 66 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 38, height: 14, borderRadius: "4px 4px 0 0", background: "#cfcac0" }} />
          <div style={{ position: "absolute", left: 0, top: 10, right: 0, bottom: 0, borderRadius: 4, background: "#ff3b1f" }} />
          <div style={{ position: "absolute", left: 0, top: 18, right: 0, bottom: 0, borderRadius: 4, background: "#e6e1d6", transform: "perspective(200px) rotateX(-18deg)", transformOrigin: "bottom" }} />
        </div>
        <span style={{ position: "absolute", left: 12, top: 10, color: "#fff", font: "11px monospace" }}>CHIKA ///</span>
      </div>
    ),
  },
  {
    href: "/concept-2",
    name: "Classic Desktop",
    pitch:
      "The straight read of the brief. Grey bevelled windows, a teal desktop, a Start menu and taskbar. Every piece of work is a file you double-click.",
    swatch: (
      <div style={{ position: "absolute", inset: 0, background: "#1f8a8a" }}>
        <div style={{ position: "absolute", left: "18%", top: "20%", width: "62%", height: "50%", background: "#c3c3c3", boxShadow: "inset -2px -2px #000, inset 2px 2px #fff" }}>
          <div style={{ height: 16, margin: 3, background: "linear-gradient(90deg,#0a1f7a,#3a7bd5)" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 18, background: "#c3c3c3", boxShadow: "inset 0 2px #fff" }} />
      </div>
    ),
  },
  {
    href: "/concept-3",
    name: "Media Center Y2K",
    pitch:
      "The showreel is the wallpaper. Glossy, bubbly chrome and a skinned media player that queues the video work. Leans into film and motion.",
    swatch: (
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 20%, #8ff3ff, #2457d6 60%, #0b1b5c)" }}>
        <div style={{ position: "absolute", left: "22%", top: "24%", width: "56%", height: "46%", borderRadius: 14, background: "linear-gradient(#e8f2ff,#9fb8e6)", boxShadow: "0 8px 20px #0006" }}>
          <div style={{ margin: 8, height: "60%", borderRadius: 8, background: "#000" }} />
        </div>
      </div>
    ),
  },
  {
    href: "/concept-4",
    name: "Explorer 1-bit",
    pitch:
      "The whole site is one big folder window, like browsing files on an old computer. Pick a folder (3D, Film, Stills) on the left, click a file and it plays or spins in the preview on the right. No overlapping windows, so it's the simplest to use on phones.",
    swatch: (
      <div style={{ position: "absolute", inset: 0, background: "#fff", backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "4px 4px" }}>
        <div style={{ position: "absolute", inset: "12%", background: "#fff", border: "2px solid #000", display: "grid", gridTemplateColumns: "1fr 2fr" }}>
          <div style={{ borderRight: "2px solid #000" }} />
          <div />
        </div>
      </div>
    ),
  },
];

export default function Home() {
  return (
    <main className={s.page}>
      <div className={s.inner}>
        <div className={s.kicker}>Chika / portfolio / design concepts</div>
        <h1 className={s.title}>Pick a direction.</h1>
        <p className={s.lede}>
          Four takes on an old-desktop portfolio. They all run on the same content (placeholder 3D models, videos and links), so
          whichever one wins, the real work drops straight in. Open each one and click around: icons open windows, windows drag,
          models orbit, videos play.
        </p>
        <div className={s.grid}>
          {concepts.map((c, i) => (
            <Link key={c.href} href={c.href} className={s.card}>
              <div className={s.swatch}>{c.swatch}</div>
              <div className={s.meta}>
                <span className={s.num}>0{i + 1}</span>
                <h2>{c.name}</h2>
                <p>{c.pitch}</p>
              </div>
            </Link>
          ))}
        </div>
        <section className={s.notes}>
          <div>
            <h3>3D models</h3>
            <p>
              Export from Blender as glTF Binary (.glb), ideally with Draco or Meshopt compression and textures at 2K or below. Files
              drop into <code>public/models</code> (or a CDN) and render with react-three-fiber.
            </p>
          </div>
          <div>
            <h3>4K video</h3>
            <p>
              Don&apos;t serve 1GB files directly. Upload masters to a streaming host (Mux, Cloudflare Stream or Bunny Stream). They
              transcode to adaptive HLS so each visitor gets the quality their connection can handle, up to 4K. The player here
              already speaks HLS.
            </p>
          </div>
          <div>
            <h3>Placeholders</h3>
            <ul>
              <li>Models are generated shapes (scripts/make-placeholder-models.mjs)</li>
              <li>Showreel is a public HLS test stream</li>
              <li>Loops and stills are generated gradients</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
