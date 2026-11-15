"use client";

import Link from "next/link";
import { Michroma } from "next/font/google";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { items, owner, type Item } from "@/lib/content";
import { useWindowManager } from "@/components/desktop/useWindowManager";
import Window from "@/components/desktop/Window";
import Icon from "@/components/desktop/Icon";
import Clock from "@/components/desktop/Clock";
import VideoPlayer from "@/components/media/VideoPlayer";
import ItemContent from "@/components/media/ItemContent";
import s from "./styles.module.css";

const display = Michroma({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const palette = { a: "#b6ff5e", b: "#2457d6", c: "#eaf6ff", ink: "#08204f" };
const videos = items.filter((i) => i.kind === "video");
const wallpapers = ["/video/loop-a.mp4", "/video/loop-b.mp4"];

// Hand-placed "scattered" layout, as % of the viewport.
const startPos: Record<string, [number, number]> = {
  about: [4, 8], reel: [12, 30], sculpture: [5, 52], figure: [16, 66], object: [80, 12],
  "loop-a": [88, 34], "loop-b": [78, 56], stills: [90, 72], instagram: [62, 80], vimeo: [70, 86], contact: [26, 84],
};

export default function Desktop() {
  const wm = useWindowManager();
  const [nowPlaying, setNowPlaying] = useState<Item>(videos[0]);
  const [wall, setWall] = useState(0);
  const [pos, setPos] = useState(startPos);
  const dragged = useRef(false);

  useEffect(() => {
    const vw = window.innerWidth;
    wm.open("player", { w: Math.min(820, vw - 24), h: 520 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const launch = (item: Item) => {
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    if (item.kind === "video") {
      setNowPlaying(item);
      return wm.open("player");
    }
    wm.open(item.id, item.kind === "model" ? { w: 500, h: 500 } : item.kind === "gallery" ? { w: 560, h: 480 } : { w: 420, h: 300 });
  };

  const onIconDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    dragged.current = false;
    const sx = e.clientX, sy = e.clientY;
    const [px, py] = pos[id];
    const move = (ev: globalThis.PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) dragged.current = true;
      setPos((p) => ({
        ...p,
        [id]: [Math.min(94, Math.max(0, px + (dx / window.innerWidth) * 100)), Math.min(88, Math.max(0, py + (dy / window.innerHeight) * 100))],
      }));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className={`${s.root} ${display.variable}`}>
      <div className={s.wallpaper}>
        <VideoPlayer key={wall} src={wallpapers[wall]} autoPlay loop controls={false} fit="cover" />
      </div>
      <div className={s.sheen} />

      <header className={s.brand}>
        <span className={s.logo}>{owner.name.toUpperCase()}</span>
        <span className={s.role}>{owner.role}</span>
      </header>

      {items.map((item) => (
        <button
          key={item.id}
          className={s.icon}
          style={{ left: `${pos[item.id][0]}%`, top: `${pos[item.id][1]}%` }}
          onPointerDown={(e) => onIconDown(e, item.id)}
          onClick={() => !dragged.current && launch(item)}
        >
          <span className={s.bubble}><Icon kind={item.kind} size={34} palette={palette} /></span>
          <span className={s.label}>{item.label}</span>
        </button>
      ))}

      {wm.wins.map((win) => {
        const isPlayer = win.id === "player";
        const item = isPlayer ? undefined : items.find((i) => i.id === win.id)!;
        const title = isPlayer ? `ChikaPlayer — ${nowPlaying.label}` : item!.label;
        return (
          <Window
            key={win.id}
            win={win}
            wm={wm}
            title={title}
            className={`${s.window} ${isPlayer ? s.playerWin : ""}`}
            bodyClassName={s.body}
            maxInset={{ top: 0, bottom: 56 }}
            chrome={(c) => (
              <div className={`${s.titlebar} ${c.active ? s.active : ""}`} {...c.dragHandle}>
                <span className={s.lights}>
                  <button onClick={c.onClose} aria-label="Close" className={s.lClose} />
                  <button onClick={c.onMinimize} aria-label="Minimize" className={s.lMin} />
                  <button onClick={c.onToggleMax} aria-label="Maximize" className={s.lMax} />
                </span>
                <span className={s.titleText}>{c.title}</span>
              </div>
            )}
          >
            {isPlayer ? (
              <div className={s.player}>
                <div className={s.screen}>
                  <VideoPlayer key={nowPlaying.id} src={nowPlaying.src!} poster={nowPlaying.poster} autoPlay={!nowPlaying.src!.includes(".m3u8")} />
                </div>
                <aside className={s.playlist}>
                  <div className={s.plHead}>Playlist</div>
                  {videos.map((v, i) => (
                    <button key={v.id} className={`${s.track} ${v.id === nowPlaying.id ? s.trackOn : ""}`} onClick={() => setNowPlaying(v)}>
                      <span className={s.trackNo}>{String(i + 1).padStart(2, "0")}</span>
                      <span className={s.trackMeta}><b>{v.label}</b><small>{v.blurb}</small></span>
                    </button>
                  ))}
                  <div className={s.marquee}><span>now playing ✦ {nowPlaying.label} ✦ {nowPlaying.blurb} ✦ {owner.name} ✦</span></div>
                </aside>
              </div>
            ) : (
              <ItemContent item={item!} modelBackground="radial-gradient(circle at 50% 30%, #ffffff, #b9d3f5)" />
            )}
          </Window>
        );
      })}

      <footer className={s.dock}>
        <Link href="/" className={s.pill}>◀ Concepts</Link>
        <button className={s.pill} onClick={() => setWall((w) => (w + 1) % wallpapers.length)}>✺ Wallpaper</button>
        <div className={s.dockTasks}>
          {wm.wins.map((win) => (
            <button key={win.id} className={`${s.pill} ${wm.activeId === win.id ? s.pillOn : ""}`} onClick={() => (wm.activeId === win.id ? wm.minimize(win.id) : wm.focus(win.id))}>
              {win.id === "player" ? "▶ Player" : items.find((i) => i.id === win.id)!.label}
            </button>
          ))}
        </div>
        <span className={s.pill}><Clock /></span>
      </footer>
    </div>
  );
}
