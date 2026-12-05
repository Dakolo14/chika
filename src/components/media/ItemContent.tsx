"use client";

import { useEffect, useState } from "react";
import type { Item } from "@/lib/content";
import { design, films, owner, photography, socials } from "@/lib/content";
import VideoPlayer from "./VideoPlayer";
import ModelViewer from "./ModelViewer";
import s from "./item.module.css";

export type ItemNav = { index: number; total: number; prev: () => void; next: () => void; active: boolean };

/** Renders the body of any portfolio item. The desktop wraps it in window chrome. */
export default function ItemContent({ item, modelBackground, nav }: { item: Item; modelBackground?: string; nav?: ItemNav }) {
  switch (item.kind) {
    case "video":
      return <VideoPlayer src={item.src!} poster={item.poster} autoPlay={!item.src!.includes(".m3u8")} loop />;
    case "model":
      return <ModelViewer src={item.src!} background={modelBackground} />;
    case "image":
      return <ImageViewer item={item} nav={nav} />;
    case "about":
      return <About item={item} />;
    case "contact":
      return <Contact item={item} />;
    case "link":
      return (
        <div className={s.pad}>
          <a href={item.src} target="_blank" rel="noreferrer">{item.src}</a>
        </div>
      );
  }
}

function ImageViewer({ item, nav }: { item: Item; nav?: ItemNav }) {
  const [loaded, setLoaded] = useState<string | null>(null);

  useEffect(() => {
    if (!nav?.active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") nav.prev();
      if (e.key === "ArrowRight") nav.next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nav]);

  return (
    <div className={s.viewer}>
      <div className={s.stage}>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote portfolio CDN, already sized */}
        <img
          key={item.src}
          src={item.src}
          alt={item.title ?? item.label}
          className={`${s.photo} ${loaded === item.src ? s.photoIn : ""}`}
          onLoad={() => setLoaded(item.src!)}
          draggable={false}
        />
        {nav && nav.total > 1 && (
          <>
            <button className={`${s.arrow} ${s.arrowL}`} onClick={nav.prev} aria-label="Previous">←</button>
            <button className={`${s.arrow} ${s.arrowR}`} onClick={nav.next} aria-label="Next">→</button>
          </>
        )}
      </div>
      <footer className={s.caption}>
        {nav && <span className={s.count}>{String(nav.index + 1).padStart(2, "0")} / {String(nav.total).padStart(2, "0")}</span>}
        <div className={s.capText}>
          <b>{item.title}</b>
          <span>{item.blurb}</span>
        </div>
        {item.href && (
          <a className={s.cta} href={item.href} target="_blank" rel="noreferrer">
            {item.label.endsWith(".mov") ? "Watch film" : "Full project"} ↗
          </a>
        )}
      </footer>
    </div>
  );
}

const TAGS = ["Culture", "Football", "Fashion", "Afro-fusion", "Pop art", "Editorial", "Film"];

function Marquee({ words, className }: { words: string[]; className?: string }) {
  const run = words.map((w) => `${w} ✶ `).join("");
  return (
    <div className={`${s.marquee} ${className ?? ""}`} aria-hidden>
      <span>{run}{run}</span>
      <span>{run}{run}</span>
    </div>
  );
}

function About({ item }: { item: Item }) {
  const strip = [...photography.slice(0, 6), ...design.slice(0, 6)];
  const specs: [string, string][] = [
    ["Name", owner.fullName],
    ["Alias", owner.alias],
    ["Disciplines", "Graphic design · Photography · Film"],
    ["Founder of", owner.brand.name],
    ["Shot in", "Dallas · Tokyo"],
    ["On file", `${design.length} designs · ${photography.length} photo stories · ${films.length} films`],
  ];
  return (
    <div className={s.about}>
      {/* his showreel plays through the letters of his name */}
      <div className={s.knock}>
        <video src="/media/hero.mp4" poster="/media/hero-poster.jpg" autoPlay muted loop playsInline aria-hidden />
        <div className={s.knockText}>
          <span>Sid</span>
          <span>Genesis</span>
        </div>
      </div>
      <div className={s.aboutBar}>
        <span>{owner.fullName}</span>
        <span className={s.blink}>● online</span>
      </div>
      <Marquee words={TAGS} />
      <div className={s.aboutBody}>
        {item.body?.map((p) => <p key={p}>{p}</p>)}
        <dl className={s.specs}>
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.strip} aria-hidden>
        <div>
          {[...strip, ...strip].map((it, i) => (
            <span key={i} style={{ backgroundImage: `url("${it.src}")` }} />
          ))}
        </div>
      </div>
      <div className={s.chips}>
        <a href={owner.portfolio.href} target="_blank" rel="noreferrer">See the work ↗</a>
        <a href={owner.brand.href} target="_blank" rel="noreferrer">{owner.brand.name} ↗</a>
        <a href={socials[0].href} target="_blank" rel="noreferrer">@sid.genesis ↗</a>
        <a className={s.chipHot} href={`mailto:${owner.email}`}>Let’s talk ✶</a>
      </div>
    </div>
  );
}

const CLASSES = ["Commission", "Collab", "Press", "Just saying hi"];

function Contact({ item }: { item: Item }) {
  const [copied, setCopied] = useState(false);
  const [kind, setKind] = useState(CLASSES[0]);
  const copy = () => {
    navigator.clipboard?.writeText(owner.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  const subject = encodeURIComponent(`${kind} — via the desktop`);
  return (
    <div className={s.contact}>
      <Marquee words={["Let’s make something"]} className={s.marqueeBig} />
      <p className={s.contactLede}>{item.body?.[0]}</p>

      {/* a Flight Club boarding pass: pick a class, then board */}
      <div className={s.pass}>
        <div className={s.passMain}>
          <div className={s.passHead}>
            <span>✈ Flight Club</span>
            <span>Boarding pass</span>
          </div>
          <div className={s.route}>
            <div>
              <small>From</small>
              <b>YOU</b>
            </div>
            <span className={s.plane}>
              <i />✈<i />
            </span>
            <div>
              <small>To</small>
              <b>SID</b>
            </div>
          </div>
          <small className={s.passLabel}>Class</small>
          <div className={s.classes} role="radiogroup" aria-label="What is it about?">
            {CLASSES.map((c) => (
              <button key={c} role="radio" aria-checked={kind === c} className={kind === c ? s.classOn : ""} onClick={() => setKind(c)}>
                {c}
              </button>
            ))}
          </div>
          <small className={s.passLabel}>Gate</small>
          <div className={s.gate}>
            <span>{owner.email.split("@")[0]}@<wbr />{owner.email.split("@")[1]}</span>
            <button onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button>
          </div>
        </div>
        <div className={s.stub}>
          <div className={s.barcode} aria-hidden />
          <a className={s.board} href={`mailto:${owner.email}?subject=${subject}`}>Board →</a>
        </div>
      </div>

      <ul className={s.socials}>
        {socials.map((x, n) => (
          <li key={x.id}>
            <a href={x.href} target="_blank" rel="noreferrer">
              <em>{String(n + 1).padStart(2, "0")}</em>
              {x.label}
              <span>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
