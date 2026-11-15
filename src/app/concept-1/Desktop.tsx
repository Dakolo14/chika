"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { items, owner, type Item } from "@/lib/content";
import { useWindowManager } from "@/components/desktop/useWindowManager";
import Window from "@/components/desktop/Window";
import Clock from "@/components/desktop/Clock";
import Icon from "@/components/desktop/Icon";
import ItemContent from "@/components/media/ItemContent";
import { folders, type Folder } from "./folders";
import s from "./styles.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const iconInk = { a: "#ffffff", b: "#ff3b1f", c: "#000000", ink: "#ffffff" };

const sizeFor = (item: Item) =>
  item.kind === "video" ? { w: 760, h: 470 } : item.kind === "model" ? { w: 560, h: 560 } : item.kind === "gallery" ? { w: 580, h: 480 } : { w: 440, h: 320 };

export default function Desktop() {
  const wm = useWindowManager();
  const [hovered, setHovered] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const hoveredFolder = folders.find((f) => f.id === hovered);

  const openItem = (item: Item) => {
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    wm.open(item.id, sizeFor(item));
  };

  // A folder with one thing in it opens that thing; otherwise it opens as a folder window.
  const openFolder = (f: Folder) => {
    if (f.items.length === 1 && f.items[0].kind !== "link") return openItem(f.items[0]);
    wm.open(f.id, { w: 520, h: 340 });
  };

  return (
    <div className={s.root} onPointerMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}>
      <Scene folders={folders} hovered={hovered} onHover={setHovered} onOpen={openFolder} />

      <header className={s.top}>
        <span>{`${owner.name.toUpperCase()} ///`}</span>
        <span className={s.dim}>{owner.role}</span>
        <span className={s.spacer} />
        <span className={s.dim}><Clock format="long" /></span>
        <Link href="/" className={s.back}>[ concepts ]</Link>
      </header>

      <nav className={s.index} aria-label="Folders">
        {folders.map((f, i) => (
          <button
            key={f.id}
            className={hovered === f.id ? s.on : ""}
            onMouseEnter={() => setHovered(f.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => openFolder(f)}
          >
            <span className={s.n}>{String(i + 1).padStart(2, "0")}</span>
            {f.name}
            <span className={s.n}>{f.items.length}</span>
          </button>
        ))}
      </nav>

      {hoveredFolder && (
        <div className={s.cursorLabel} style={{ left: cursor.x + 16, top: cursor.y + 16 }}>
          <b>{hoveredFolder.name}</b>
          <span>{hoveredFolder.note}</span>
        </div>
      )}

      <p className={s.hint}>hover a folder to peek · click to open · drag windows</p>

      {wm.wins.map((win) => {
        const folder = folders.find((f) => f.id === win.id);
        const item = folder ? undefined : items.find((i) => i.id === win.id)!;
        const title = folder ? `${folder.name}/` : item!.label;
        return (
          <Window
            key={win.id}
            win={win}
            wm={wm}
            title={title}
            className={`${s.window} ${wm.activeId === win.id ? s.winActive : ""}`}
            bodyClassName={s.body}
            maxInset={{ top: 40 }}
            chrome={(c) => (
              <div className={s.titlebar} {...c.dragHandle}>
                <span>{c.title}</span>
                <span className={s.spacer} />
                <button onClick={c.onMinimize}>_</button>
                <button onClick={c.onToggleMax}>{c.maximized ? "▫" : "□"}</button>
                <button onClick={c.onClose}>x</button>
              </div>
            )}
          >
            {folder ? (
              <div className={s.folderView}>
                <div className={s.folderMeta}>{folder.items.length} items · {folder.note}</div>
                <div className={s.folderGrid}>
                  {folder.items.map((it) => (
                    <button key={it.id} className={s.fileTile} onClick={() => openItem(it)}>
                      <Icon kind={it.kind} size={44} palette={iconInk} />
                      <b>{it.label}</b>
                      <span>{it.blurb}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ItemContent item={item!} modelBackground="#050505" />
            )}
          </Window>
        );
      })}
    </div>
  );
}
