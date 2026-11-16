"use client";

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
  const [menu, setMenu] = useState<"chika" | "go" | null>(null);
  // Hovering the dock wakes the matching 3D folder, without the cursor label.
  const [dockHover, setDockHover] = useState<string | null>(null);
  const hoveredFolder = folders.find((f) => f.id === hovered);

  const openItem = (item: Item) => {
    setMenu(null);
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    wm.open(item.id, sizeFor(item));
  };

  // A folder with one thing in it opens that thing; otherwise it opens as a folder window.
  const openFolder = (f: Folder) => {
    setMenu(null);
    if (f.items.length === 1 && f.items[0].kind !== "link") return openItem(f.items[0]);
    wm.open(f.id, { w: 520, h: 340 });
  };

  // A folder counts as "running" if its window, or any of its files, is open.
  const isOpen = (f: Folder) => wm.wins.some((w) => w.id === f.id || f.items.some((i) => i.id === w.id));
  const closeAll = () => {
    wm.wins.forEach((w) => wm.close(w.id));
    setMenu(null);
  };
  const byId = (id: string) => items.find((i) => i.id === id)!;

  return (
    <div
      className={s.root}
      onPointerMove={(e) => e.pointerType === "mouse" && setCursor({ x: e.clientX, y: e.clientY })}
      onClick={() => setMenu(null)}
    >
      <Scene folders={folders} hovered={hovered ?? dockHover} onHover={setHovered} onOpen={openFolder} />

      {/* macOS-style menu bar */}
      <header className={s.menubar} onClick={(e) => e.stopPropagation()}>
        <div className={s.menuWrap}>
          <button className={`${s.menuItem} ${s.brand} ${menu === "chika" ? s.menuOn : ""}`} onClick={() => setMenu(menu === "chika" ? null : "chika")}>
            <span className={s.mark} aria-hidden>✦</span>
            {owner.name}
          </button>
          {menu === "chika" && (
            <div className={s.dropdown}>
              <button onClick={() => openItem(byId("about"))}>About {owner.name}</button>
              <button onClick={() => openItem(byId("contact"))}>Contact…</button>
              <hr />
              <button onClick={closeAll} disabled={!wm.wins.length}>Close All Windows</button>
            </div>
          )}
        </div>
        <div className={`${s.menuWrap} ${s.hideSm}`}>
          <button className={`${s.menuItem} ${menu === "go" ? s.menuOn : ""}`} onClick={() => setMenu(menu === "go" ? null : "go")}>Go</button>
          {menu === "go" && (
            <div className={s.dropdown}>
              {folders.map((f) => (
                <button key={f.id} onClick={() => openFolder(f)}>
                  {f.name}
                  <span>{f.items.length}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <span className={`${s.menuDim} ${s.hideSm}`}>{owner.role}</span>
        <span className={s.spacer} />
        <span className={s.menuDim}><Clock format="long" /></span>
      </header>

      {hoveredFolder && cursor.x > 0 && (
        <div className={s.cursorLabel} style={{ left: cursor.x + 16, top: cursor.y + 16 }}>
          <b>{hoveredFolder.name}</b>
          <span>{hoveredFolder.note}</span>
        </div>
      )}

      <p className={s.hint}>hover a folder to peek · click to open</p>

      {/* Dock */}
      <nav className={s.dock} aria-label="Folders">
        {folders.map((f) => (
          <button
            key={f.id}
            className={`${s.dockItem} ${hovered === f.id ? s.dockHot : ""}`}
            onMouseEnter={() => setDockHover(f.id)}
            onMouseLeave={() => setDockHover(null)}
            onClick={(e) => { e.stopPropagation(); openFolder(f); }}
            aria-label={f.name}
          >
            <span className={s.tip}>{f.name}</span>
            <span className={s.miniFolder} aria-hidden><i /><b /></span>
            <span className={`${s.dot} ${isOpen(f) ? s.dotOn : ""}`} />
          </button>
        ))}
      </nav>

      {wm.wins.map((win) => {
        const folder = folders.find((f) => f.id === win.id);
        const item = folder ? undefined : byId(win.id);
        const title = folder ? folder.name : item!.label;
        const active = wm.activeId === win.id;
        return (
          <Window
            key={win.id}
            win={win}
            wm={wm}
            title={title}
            className={`${s.window} ${active ? s.winActive : ""}`}
            bodyClassName={s.body}
            maxInset={{ top: 28 }}
            chrome={(c) => (
              <div className={s.titlebar} {...c.dragHandle}>
                <span className={s.lights}>
                  <button className={s.lClose} onClick={c.onClose} aria-label="Close"><span>×</span></button>
                  <button className={s.lMin} onClick={c.onMinimize} aria-label="Minimize"><span>−</span></button>
                  <button className={s.lMax} onClick={c.onToggleMax} aria-label="Zoom"><span>+</span></button>
                </span>
                <span className={s.titleText}>{c.title}</span>
                <span className={s.lightsSpacer} />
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
