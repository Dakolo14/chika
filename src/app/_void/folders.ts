import { about, contact, design, films, links, photography, type Item } from "@/lib/content";

export type Folder = {
  id: string;
  name: string;
  note: string;
  items: Item[];
  /** Up to three images that peek out of the 3D folder on hover. */
  peek: string[];
};

const covers = (list: Item[], picks: number[]) => picks.map((i) => list[i]?.src).filter(Boolean) as string[];

/** The desktop is a set of folders; each one holds a slice of his work. */
export const folders: Folder[] = [
  { id: "f-about", name: "About", note: "who is sid genesis", items: [about], peek: ["/media/hero-poster.jpg"] },
  { id: "f-design", name: "Graphic Design", note: "posters, covers & pop art", items: design, peek: covers(design, [3, 6, 0]) },
  { id: "f-photo", name: "Photography", note: "editorial, street & portrait", items: photography, peek: covers(photography, [6, 3, 0]) },
  { id: "f-film", name: "Film", note: "showreel & capsule films", items: films, peek: ["/media/hero-poster.jpg", films[1].src!] },
  { id: "f-links", name: "Elsewhere", note: "instagram, behance & more", items: links, peek: [] },
  { id: "f-contact", name: "Contact", note: "let’s make something", items: [contact], peek: [] },
];
