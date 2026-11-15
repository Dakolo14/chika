import { items, type Item } from "@/lib/content";

export type Folder = { id: string; name: string; note: string; items: Item[] };

const pick = (fn: (i: Item) => boolean) => items.filter(fn);

/** Void's desktop is a set of folders; each one holds a slice of the portfolio. */
export const folders: Folder[] = [
  { id: "f-about", name: "About Me", note: "who is chika", items: pick((i) => i.kind === "about") },
  { id: "f-3d", name: "3D Work", note: "models, drag to orbit", items: pick((i) => i.kind === "model") },
  { id: "f-film", name: "Films", note: "reels and loops", items: pick((i) => i.kind === "video") },
  { id: "f-stills", name: "Stills", note: "renders and frames", items: pick((i) => i.kind === "gallery") },
  { id: "f-links", name: "Links", note: "elsewhere online", items: pick((i) => i.kind === "link") },
  { id: "f-contact", name: "Contact", note: "bookings and enquiries", items: pick((i) => i.kind === "contact") },
];
