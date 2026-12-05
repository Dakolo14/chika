"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { items, owner, type Item } from "@/lib/content";
import { useWindowManager } from "@/components/desktop/useWindowManager";
import Window from "@/components/desktop/Window";
import Clock from "@/components/desktop/Clock";
import Icon from "@/components/desktop/Icon";
import ItemContent from "@/components/media/ItemContent";
import { folders, type Folder } from "./folders";
import s from "./styles.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const iconInk = { a: "#ffffff", b: "#c4161c", c: "#000000", ink: "#ffffff" };

const sizeFor = (item: Item) =>
  item.kind === "video" ? { w: 820, h: 500 }
  : item.kind === "image" ? { w: 820, h: 580 }
  : item.kind === "model" ? { w: 560, h: 560 }
  : item.kind === "contact" ? { w: 520, h: 640 }
  : item.kind === "about" ? { w: 540, h: 660 }
  : { w: 480, h: 420 };

const byId = (id: string) => items.find((i) => i.id === id)!;
const folderOf = (id: string) => folders.find((f) => f.items.some((i) => i.id === id));

export default function Desktop() {
  const wm = useWindowManager();
  const [hovered, setHovered] = useState<string | null>(null);
  const [menu, setMenu] = useState<"chika" | "go" | null>(null);
  // Hovering the dock wakes the matching 3D folder too.
  const [dockHover, setDockHover] = useState<string | null>(null);
  // Image windows can page through their folder; this maps window id -> item shown.
  const [showing, setShowing] = useState<Record<string, string>>({});
  // Touch screens can't hover, so the folders take turns peeking while the desktop is idle.
  const [autoPeek, setAutoPeek] = useState<string | null>(null);
  const idle = wm.wins.every((w) => w.minimized);
  useEffect(() => {
    if (!idle || !window.matchMedia("(hover: none)").matches) return;
    let n = 0;
    const tick = setInterval(() => {
      n = (n + 1) % (folders.length + 1);
      setAutoPeek(n === folders.length ? null : folders[n].id);
    }, 2600);
    return () => {
      clearInterval(tick);
      setAutoPeek(null);
    };
  }, [idle]);
  const focusId = hovered ?? dockHover ?? autoPeek;
  const focused = folders.find((f) => f.id === focusId);

  const openItem = (item: Item) => {
    setMenu(null);
    if (item.kind === "link") return void window.open(item.src, "_blank", "noopener");
    wm.open(item.id, sizeFor(item));
  };

  // A folder with one thing in it opens that thing; otherwise it opens as a folder window.
  const openFolder = (f: Folder) => {
    setMenu(null);
    // The window will cover the folder, so the canvas never sees the pointer leave.
    setHovered(null);
    document.body.style.cursor = "";
    if (f.items.length === 1 && f.items[0].kind !== "link") return openItem(f.items[0]);
    wm.open(f.id, { w: f.items[0]?.kind === "image" ? 700 : 520, h: f.items[0]?.kind === "image" ? 500 : 360 });
  };

  const isOpen = (f: Folder) => wm.wins.some((w) => w.id === f.id || f.items.some((i) => i.id === w.id));
  const closeAll = () => {
    wm.wins.forEach((w) => wm.close(w.id));
    setMenu(null);
  };

  // Esc closes the front window.
  const { activeId, close } = wm;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && activeId && close(activeId);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, close]);

  // A big wordmark behind the folders shows the folder you're pointing at.
  const word = focused?.name.toUpperCase() ?? "";
  const wordSize = useMemo(() => `min(${(92 / (Math.max(1, word.length) * 0.5)).toFixed(2)}vw, 34vh)`, [word]);

  return (
    <div className={s.root} onClick={() => setMenu(null)}>
      {/* Wallpaper: his showreel, slowed into the background */}
      <video className={s.wallpaper} src="/media/hero.mp4" poster="/media/hero-poster.jpg" autoPlay muted loop playsInline aria-hidden />
      <div className={s.wash} aria-hidden />
      <div className={s.wordmark} aria-hidden style={{ fontSize: wordSize }}>
        {word && <span key={word}>{word}</span>}
      </div>

      <Scene folders={folders} hovered={focusId} onHover={setHovered} onOpen={openFolder} />
      <div className={s.grain} aria-hidden />

      {/* macOS-style menu bar */}
      <header className={s.menubar} onClick={(e) => e.stopPropagation()}>
        <div className={s.menuWrap}>
          <button className={`${s.menuItem} ${s.brand} ${menu === "chika" ? s.menuOn : ""}`} onClick={() => setMenu(menu === "chika" ? null : "chika")}>
            <span className={s.mark} aria-hidden>✶</span>
            {owner.alias}
          </button>
          {menu === "chika" && (
            <div className={s.dropdown}>
              <button onClick={() => openItem(byId("about"))}>About {owner.alias}</button>
              <button onClick={() => openItem(byId("contact"))}>Let’s Talk…</button>
              <a href={owner.portfolio.href} target="_blank" rel="noreferrer">{owner.portfolio.name}<span>↗</span></a>
              <a href={owner.brand.href} target="_blank" rel="noreferrer">{owner.brand.name}<span>↗</span></a>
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
        <a className={`${s.menuDim} ${s.menuLink} ${s.menuHot}`} href={owner.portfolio.href} target="_blank" rel="noreferrer">
          <span className={s.hideSm}>{owner.portfolio.name}</span>
          <span className={s.showSm}>Portfolio</span> ↗
        </a>
        <a className={`${s.menuDim} ${s.menuLink} ${s.hideSm}`} href={owner.brand.href} target="_blank" rel="noreferrer">{owner.brand.name} ↗</a>
        <span className={s.menuDim}><Clock format="long" /></span>
      </header>

      {/* Caption above the dock: what's under the pointer, or a quiet hint */}
      <p className={s.caption} aria-live="polite">
        {focused ? (
          <>
            <b>{String(focused.items.length).padStart(2, "0")}</b> {focused.items.length === 1 ? "file" : "files"} · {focused.note}
          </>
        ) : (
          <>design · photo · film <i>—</i> pick a folder</>
        )}
      </p>

      {/* Dock */}
      <nav className={s.dock} aria-label="Folders">
        {folders.map((f) => (
          <button
            key={f.id}
            className={`${s.dockItem} ${focusId === f.id ? s.dockHot : ""}`}
            onMouseEnter={() => setDockHover(f.id)}
            onMouseLeave={() => setDockHover(null)}
            onClick={(e) => { e.stopPropagation(); openFolder(f); }}
            aria-label={f.name}
          >
            <span className={s.tip}>{f.name}</span>
            <span className={s.miniFolder} aria-hidden>
              <i />
              {f.peek[0] && <em style={{ backgroundImage: `url("${f.peek[0]}")` }} />}
              <b />
            </span>
            <span className={`${s.dot} ${isOpen(f) ? s.dotOn : ""}`} />
          </button>
        ))}
        <span className={s.dockDivider} aria-hidden />
        {/* his main portfolio, as an "app" in the dock */}
        <a className={`${s.dockItem} ${s.dockApp}`} href={owner.portfolio.href} target="_blank" rel="noreferrer" aria-label={`${owner.portfolio.name} (opens in a new tab)`}>
          <span className={s.tip}>{owner.portfolio.name} ↗</span>
          <span className={s.appIcon} aria-hidden>
            <b>SG</b>
            <i>✶</i>
          </span>
          <span className={s.dot} />
        </a>
      </nav>

      {wm.wins.map((win) => {
        const folder = folders.find((f) => f.id === win.id);
        const item = folder ? undefined : byId(showing[win.id] ?? win.id);
        const siblings = item?.kind === "image" ? folderOf(item.id)?.items.filter((i) => i.kind === "image") ?? [] : [];
        const idx = item ? siblings.findIndex((i) => i.id === item.id) : -1;
        const go = (d: number) => setShowing((m) => ({ ...m, [win.id]: siblings[(idx + d + siblings.length) % siblings.length].id }));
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
              <FolderView folder={folder} onOpen={openItem} />
            ) : (
              <ItemContent
                item={item!}
                modelBackground="#050505"
                nav={idx >= 0 ? { index: idx, total: siblings.length, prev: () => go(-1), next: () => go(1), active } : undefined}
              />
            )}
          </Window>
        );
      })}

      <div className={s.boot} aria-hidden>
        <span className={s.bootMark}>✶</span>
        <span className={s.bootName}>{owner.alias}</span>
        <span className={s.bootBar}><i /></span>
      </div>
    </div>
  );
}

function FolderView({ folder, onOpen }: { folder: Folder; onOpen: (i: Item) => void }) {
  const visual = folder.items.some((i) => i.kind === "image" || i.kind === "video");
  return (
    <div className={s.folderView}>
      <div className={s.folderMeta}>
        <span>{folder.items.length} items</span>
        <span>{folder.note}</span>
      </div>
      {visual ? (
        <div className={s.thumbGrid}>
          {folder.items.map((it, n) => (
            <button key={it.id} className={s.thumb} onClick={() => onOpen(it)} style={{ animationDelay: `${n * 35}ms` }}>
              <span className={s.thumbImg} style={{ backgroundImage: `url("${it.kind === "video" ? it.poster : it.src}")` }}>
                {it.kind === "video" && <span className={s.play}>▶</span>}
                <span className={s.thumbNo}>{String(n + 1).padStart(2, "0")}</span>
              </span>
              <b>{it.title ?? it.label}</b>
              <span>{it.blurb}</span>
            </button>
          ))}
        </div>
      ) : null}
      {visual && folder.items.length > 4 && (
        <a className={s.folderMore} href={owner.portfolio.href} target="_blank" rel="noreferrer">
          <span>See the full projects on the portfolio</span>
          <b>↗</b>
        </a>
      )}
      {!visual && (
        <div className={s.folderGrid}>
          {folder.items.map((it) => (
            <button key={it.id} className={s.fileTile} onClick={() => onOpen(it)}>
              <Icon kind={it.kind} size={40} palette={iconInk} />
              <b>{it.label}</b>
              <span>{it.blurb}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
