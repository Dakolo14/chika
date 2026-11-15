"use client";

import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { useMemo, useState, type KeyboardEvent } from "react";
import { items, owner, type Item } from "@/lib/content";
import Icon from "@/components/desktop/Icon";
import Clock from "@/components/desktop/Clock";
import ItemContent from "@/components/media/ItemContent";
import s from "./styles.module.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel" });
const ink = { a: "#ffffff", b: "#000000", c: "#ffffff", ink: "#000000" };

type Folder = { id: string; name: string; path: string; filter: (i: Item) => boolean };
const folders: Folder[] = [
  { id: "all", name: "Chika", path: "C:\\CHIKA", filter: () => true },
  { id: "3d", name: "3D", path: "C:\\CHIKA\\WORK\\3D", filter: (i) => i.kind === "model" },
  { id: "film", name: "Film", path: "C:\\CHIKA\\WORK\\FILM", filter: (i) => i.kind === "video" },
  { id: "stills", name: "Stills", path: "C:\\CHIKA\\WORK\\STILLS", filter: (i) => i.kind === "gallery" },
  { id: "info", name: "Info", path: "C:\\CHIKA\\INFO", filter: (i) => i.kind === "about" || i.kind === "contact" },
  { id: "links", name: "Links", path: "C:\\CHIKA\\LINKS", filter: (i) => i.kind === "link" },
];

export default function Explorer() {
  const [folderId, setFolderId] = useState("all");
  const [view, setView] = useState<"icons" | "list">("icons");
  const [oneBit, setOneBit] = useState(true);
  const [selected, setSelected] = useState<string>("about");
  const [full, setFull] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);

  const folder = folders.find((f) => f.id === folderId)!;
  const list = useMemo(() => items.filter(folder.filter), [folder]);
  const current = list.find((i) => i.id === selected) ?? list[0];

  const openItem = (item: Item) => {
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    setSelected(item.id);
    setFull(true);
  };

  const onKey = (e: KeyboardEvent) => {
    const idx = list.findIndex((i) => i.id === current?.id);
    const step = view === "icons" ? { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 } : { ArrowDown: 1, ArrowUp: -1 };
    const d = (step as Record<string, number>)[e.key];
    if (d) {
      e.preventDefault();
      const next = list[Math.min(list.length - 1, Math.max(0, idx + d))];
      if (next) setSelected(next.id);
    } else if (e.key === "Enter" && current) openItem(current);
    else if (e.key === "Escape") setFull(false);
  };

  return (
    <div className={`${s.root} ${pixel.variable} ${oneBit ? s.oneBit : ""}`} onClick={() => setMenu(null)}>
      <div className={s.frame} tabIndex={0} onKeyDown={onKey}>
        <div className={s.titlebar}>
          <span className={s.closeBox} />
          <span className={s.stripes} />
          <span className={s.title}>{owner.name} — Explorer</span>
          <span className={s.stripes} />
          <Link href="/" className={s.backBtn}>Concepts</Link>
        </div>

        <div className={s.menubar} onClick={(e) => e.stopPropagation()}>
          {(["File", "View", "Help"] as const).map((m) => (
            <div key={m} className={s.menuWrap}>
              <button className={menu === m ? s.menuOn : ""} onClick={() => setMenu(menu === m ? null : m)}>{m}</button>
              {menu === m && (
                <div className={s.dropdown}>
                  {m === "File" && (
                    <>
                      <button onClick={() => { if (current) openItem(current); setMenu(null); }}>Open ↵</button>
                      <Link href="/">Exit to concepts</Link>
                    </>
                  )}
                  {m === "View" && (
                    <>
                      <button onClick={() => { setView("icons"); setMenu(null); }}>{view === "icons" ? "✓ " : "  "}Icons</button>
                      <button onClick={() => { setView("list"); setMenu(null); }}>{view === "list" ? "✓ " : "  "}List</button>
                      <hr />
                      <button onClick={() => { setOneBit((v) => !v); setMenu(null); }}>{oneBit ? "✓ " : "  "}1-bit media</button>
                    </>
                  )}
                  {m === "Help" && <p>Click to preview. Double-click or Enter to open. Arrow keys move. Esc closes.</p>}
                </div>
              )}
            </div>
          ))}
          <span className={s.spacer} />
          <span className={s.clock}><Clock /></span>
        </div>

        <div className={s.address}>
          <span>Address</span>
          <div className={s.addressField}>{folder.path}{current && folder.filter(current) ? `\\${current.label.toUpperCase()}` : ""}</div>
        </div>

        <div className={s.panes}>
          <nav className={s.tree} aria-label="Folders">
            {folders.map((f, i) => (
              <button
                key={f.id}
                className={`${s.treeItem} ${f.id === folderId ? s.treeOn : ""}`}
                style={{ paddingLeft: i === 0 ? 6 : ["3d", "film", "stills"].includes(f.id) ? 34 : 20 }}
                onClick={() => setFolderId(f.id)}
              >
                <Icon kind="gallery" size={16} palette={ink} />
                {f.name}
              </button>
            ))}
          </nav>

          <div className={`${s.files} ${view === "list" ? s.listView : ""}`} role="listbox" aria-label={folder.name}>
            {view === "list" && (
              <div className={s.listHead}><span>Name</span><span>Type</span><span>Year</span></div>
            )}
            {list.map((item) => (
              <button
                key={item.id}
                role="option"
                aria-selected={current?.id === item.id}
                className={`${s.file} ${current?.id === item.id ? s.fileOn : ""}`}
                onClick={(e) => (e.detail >= 2 ? openItem(item) : setSelected(item.id))}
              >
                <Icon kind={item.kind} size={view === "icons" ? 40 : 18} palette={ink} />
                <span className={s.fileName}>{item.label}</span>
                {view === "list" && (
                  <>
                    <span className={s.dim}>{item.kind}</span>
                    <span className={s.dim}>{item.year ?? "—"}</span>
                  </>
                )}
              </button>
            ))}
          </div>

          <aside className={s.preview}>
            {current && (
              <>
                <div className={s.previewMedia}>
                  {current.kind === "link" ? (
                    <div className={s.linkCard}>
                      <Icon kind="link" size={64} palette={ink} />
                      <a href={current.src} target="_blank" rel="noreferrer">Open {current.label.replace(".url", "")} ↗</a>
                    </div>
                  ) : (
                    <ItemContent key={current.id} item={current} modelBackground="#ffffff" />
                  )}
                </div>
                <dl className={s.props}>
                  <dt>Name</dt><dd>{current.label}</dd>
                  <dt>Type</dt><dd>{current.kind}</dd>
                  {current.year && (<><dt>Year</dt><dd>{current.year}</dd></>)}
                  <dt>About</dt><dd>{current.blurb}</dd>
                </dl>
                {current.kind !== "link" && (
                  <button className={s.openBtn} onClick={() => openItem(current)}>Open full screen</button>
                )}
              </>
            )}
          </aside>
        </div>

        <div className={s.statusbar}>
          <span>{list.length} object(s)</span>
          <span>{current?.label}</span>
          <span className={s.spacer} />
          <span>{owner.role}</span>
        </div>
      </div>

      {full && current && (
        <div className={s.overlay} onClick={() => setFull(false)}>
          <div className={s.overlayWin} onClick={(e) => e.stopPropagation()}>
            <div className={s.titlebar}>
              <button className={s.closeBox} onClick={() => setFull(false)} aria-label="Close" />
              <span className={s.stripes} />
              <span className={s.title}>{current.label}</span>
              <span className={s.stripes} />
            </div>
            <div className={s.overlayBody}>
              <ItemContent item={current} modelBackground="#ffffff" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
