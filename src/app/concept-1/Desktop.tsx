"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { items, owner, type Item } from "@/lib/content";
import { useWindowManager } from "@/components/desktop/useWindowManager";
import Window from "@/components/desktop/Window";
import Icon from "@/components/desktop/Icon";
import Clock from "@/components/desktop/Clock";
import ItemContent from "@/components/media/ItemContent";
import s from "./styles.module.css";

const palette = { a: "#ffd75e", b: "#1d3fbb", c: "#ffffff", ink: "#000000" };

const sizeFor = (item: Item) =>
  item.kind === "video" ? { w: 720, h: 460 } : item.kind === "model" ? { w: 520, h: 480 } : item.kind === "gallery" ? { w: 560, h: 460 } : { w: 420, h: 300 };

export default function Desktop() {
  const wm = useWindowManager();
  const [selected, setSelected] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth >= 700) wm.open("about", { w: 420, h: 300, x: 220, y: 60 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const launch = (item: Item) => {
    setStartOpen(false);
    if (item.kind === "link") {
      window.open(item.src, "_blank", "noopener");
      return;
    }
    wm.open(item.id, sizeFor(item));
  };

  // Double-click on desktop, single tap on touch screens.
  const onIconClick = (e: MouseEvent, item: Item) => {
    e.stopPropagation();
    setSelected(item.id);
    const touch = (e.nativeEvent as PointerEvent).pointerType === "touch";
    if (e.detail >= 2 || touch) launch(item);
  };

  return (
    <div className={s.root} onClick={() => { setSelected(null); setStartOpen(false); }}>
      <div className={s.icons}>
        {items.map((item) => (
          <button
            key={item.id}
            className={`${s.icon} ${selected === item.id ? s.selected : ""}`}
            onClick={(e) => onIconClick(e, item)}
            onKeyDown={(e) => e.key === "Enter" && launch(item)}
          >
            <Icon kind={item.kind} palette={palette} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {wm.wins.map((win) => {
        const item = items.find((i) => i.id === win.id)!;
        return (
          <Window
            key={win.id}
            win={win}
            wm={wm}
            title={item.label}
            className={s.window}
            bodyClassName={`${s.body} ${item.kind === "video" || item.kind === "model" ? s.bodyMedia : ""}`}
            maxInset={{ bottom: 30 }}
            chrome={(c) => (
              <div className={`${s.titlebar} ${c.active ? s.active : ""}`} {...c.dragHandle}>
                <Icon kind={item.kind} size={16} palette={palette} />
                <span className={s.titleText}>{c.title}</span>
                <button className={s.tbtn} onClick={c.onMinimize} aria-label="Minimize"><span className={s.gMin} /></button>
                <button className={s.tbtn} onClick={c.onToggleMax} aria-label="Maximize"><span className={c.maximized ? s.gRestore : s.gMax} /></button>
                <button className={s.tbtn} onClick={c.onClose} aria-label="Close"><span className={s.gClose}>×</span></button>
              </div>
            )}
          >
            {item.kind === "model" ? (
              <div className={s.modelWrap}>
                <ItemContent item={item} modelBackground="#ffffff" />
                <div className={s.status}><span>{item.blurb}</span><span>{item.year}</span></div>
              </div>
            ) : (
              <ItemContent item={item} />
            )}
          </Window>
        );
      })}

      {startOpen && (
        <div className={s.start} onClick={(e) => e.stopPropagation()}>
          <div className={s.startBand}><span>{owner.name}<b>OS</b></span></div>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <button onClick={() => launch(item)}>
                  <Icon kind={item.kind} size={22} palette={palette} />
                  {item.label.replace(/\.\w+$/, "")}
                </button>
              </li>
            ))}
            <li className={s.sep} />
            <li>
              <Link href="/" className={s.startLink}>⏻ Back to concepts</Link>
            </li>
          </ul>
        </div>
      )}

      <footer className={s.taskbar} onClick={(e) => e.stopPropagation()}>
        <button className={`${s.startBtn} ${startOpen ? s.pressed : ""}`} onClick={() => setStartOpen((v) => !v)}>
          <span className={s.flag} aria-hidden><i /><i /><i /><i /></span>
          Start
        </button>
        <div className={s.tasks}>
          {wm.wins.map((win) => {
            const item = items.find((i) => i.id === win.id)!;
            const active = wm.activeId === win.id;
            return (
              <button
                key={win.id}
                className={`${s.task} ${active ? s.pressed : ""}`}
                onClick={() => (active ? wm.minimize(win.id) : wm.focus(win.id))}
              >
                <Icon kind={item.kind} size={16} palette={palette} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <div className={s.tray}><Clock /></div>
      </footer>
    </div>
  );
}
