"use client";

import { useEffect, useState } from "react";
import type { Item } from "@/lib/content";
import { owner, socials } from "@/lib/content";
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

function About({ item }: { item: Item }) {
  return (
    <div className={s.about}>
      <div className={s.aboutHead}>
        <span className={s.kicker}>{owner.fullName}</span>
        <h1 className={s.display}>{owner.alias}</h1>
        <span className={s.role}>{owner.role}</span>
      </div>
      {item.body?.map((p) => <p key={p}>{p}</p>)}
      <div className={s.chips}>
        <a href={owner.brand.href} target="_blank" rel="noreferrer">Founder · {owner.brand.name} ↗</a>
        <a href={`mailto:${owner.email}`}>Let’s talk ✶</a>
      </div>
    </div>
  );
}

function Contact({ item }: { item: Item }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(owner.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className={s.contact}>
      <h1 className={s.display}>Let’s make something <em>✶</em></h1>
      {item.body?.map((p) => <p key={p}>{p}</p>)}
      <div className={s.mailRow}>
        <a className={s.mail} href={`mailto:${owner.email}`}>{owner.email}</a>
        <button className={s.copy} onClick={copy}>{copied ? "Copied" : "Copy"}</button>
      </div>
      <ul className={s.socials}>
        {socials.map((x) => (
          <li key={x.id}><a href={x.href} target="_blank" rel="noreferrer">{x.label} <span>↗</span></a></li>
        ))}
      </ul>
    </div>
  );
}
