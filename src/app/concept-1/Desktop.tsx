"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { items, owner, type Item } from "@/lib/content";
import { useWindowManager } from "@/components/desktop/useWindowManager";
import Window from "@/components/desktop/Window";
import Clock from "@/components/desktop/Clock";
import ItemContent from "@/components/media/ItemContent";
import s from "./styles.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Desktop() {
  const wm = useWindowManager();
  const [hovered, setHovered] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const hoveredItem = hovered ? items.find((i) => i.id === hovered) : undefined;

  const launch = (item: Item) => {
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    wm.open(item.id, item.kind === "video" ? { w: 760, h: 470 } : item.kind === "model" ? { w: 560, h: 560 } : { w: 440, h: 320 });
  };

  return (
    <div className={s.root} onPointerMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}>
      <Scene items={items} hovered={hovered} onHover={setHovered} onOpen={launch} />

      <header className={s.top}>
        <span>{`${owner.name.toUpperCase()} ///`}</span>
        <span className={s.dim}>{owner.role}</span>
        <span className={s.spacer} />
        <span className={s.dim}><Clock format="long" /></span>
        <Link href="/" className={s.back}>[ concepts ]</Link>
      </header>

      <nav className={s.index} aria-label="Index">
        {items.map((item, i) => (
          <button
            key={item.id}
            className={hovered === item.id ? s.on : ""}
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => launch(item)}
          >
            <span className={s.n}>{String(i + 1).padStart(2, "0")}</span>
            {item.label.replace(/\.\w+$/, "").replace(/_/g, " ")}
            {item.year && <span className={s.n}>{item.year}</span>}
          </button>
        ))}
      </nav>

      {hoveredItem && (
        <div className={s.cursorLabel} style={{ left: cursor.x + 16, top: cursor.y + 16 }}>
          <b>{hoveredItem.label}</b>
          <span>{hoveredItem.blurb}</span>
        </div>
      )}

      <p className={s.hint}>hover to wake · click to open · drag windows</p>

      {wm.wins.map((win) => {
        const item = items.find((i) => i.id === win.id)!;
        return (
          <Window
            key={win.id}
            win={win}
            wm={wm}
            title={item.label}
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
            <ItemContent item={item} modelBackground="#050505" />
          </Window>
        );
      })}
    </div>
  );
}
