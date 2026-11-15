"use client";

import type { Item } from "@/lib/content";
import { owner } from "@/lib/content";
import VideoPlayer from "./VideoPlayer";
import ModelViewer from "./ModelViewer";
import Gallery from "./Gallery";

/** Renders the body of any portfolio item. Each concept wraps it in its own chrome. */
export default function ItemContent({ item, modelBackground }: { item: Item; modelBackground?: string }) {
  switch (item.kind) {
    case "video":
      return <VideoPlayer src={item.src!} poster={item.poster} autoPlay={!item.src!.includes(".m3u8")} loop />;
    case "model":
      return <ModelViewer src={item.src!} background={modelBackground} />;
    case "gallery":
      return (
        <div style={{ padding: 12, overflow: "auto", height: "100%" }}>
          <Gallery />
        </div>
      );
    case "about":
      return (
        <div style={{ padding: 16, lineHeight: 1.5, overflow: "auto", height: "100%" }}>
          <p style={{ marginTop: 0 }}>
            <strong>{owner.name}</strong> / {owner.role} / {owner.location}
          </p>
          {item.body?.map((p) => <p key={p}>{p}</p>)}
        </div>
      );
    case "contact":
      return (
        <div style={{ padding: 16, lineHeight: 1.5 }}>
          {item.body?.map((p) => <p key={p} style={{ marginTop: 0 }}>{p}</p>)}
          <p>
            <a href={`mailto:${owner.email}`}>{owner.email}</a>
          </p>
        </div>
      );
    case "link":
      return (
        <div style={{ padding: 16 }}>
          <a href={item.src} target="_blank" rel="noreferrer">
            {item.src}
          </a>
        </div>
      );
  }
}
