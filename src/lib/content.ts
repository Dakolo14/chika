// Single source of truth for Chika's portfolio content.
// Every concept renders from this list, so swapping placeholders for real work
// (GLBs from Blender, streamed 4K videos, real links) updates all four designs.

export type ItemKind = "about" | "video" | "model" | "gallery" | "link" | "contact";

export type Item = {
  id: string;
  /** Filename-style label shown under desktop icons. */
  label: string;
  kind: ItemKind;
  /** Short line used in lists / explorer details. */
  blurb: string;
  year?: string;
  /** video: HLS (.m3u8) or MP4 url. model: .glb url. link: external url. */
  src?: string;
  poster?: string;
  /** Extra copy for about/contact windows. */
  body?: string[];
};

// Public HLS test stream (adaptive bitrate up to 1080p) standing in for a 4K reel.
// In production this becomes a Mux / Cloudflare Stream / Bunny Stream playback URL.
export const DEMO_HLS = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

export const owner = {
  name: "Chika",
  role: "3D artist & director",
  location: "Lagos / Everywhere",
  email: "hello@chika.studio", // placeholder
};

export const items: Item[] = [
  {
    id: "about",
    label: "About_Me.txt",
    kind: "about",
    blurb: "Who is Chika",
    body: [
      "Chika is a 3D artist and director building worlds in Blender and bending them into film, fashion and music visuals.",
      "This is placeholder copy. Replace it with the real bio, clients, press and anything else that should live here.",
    ],
  },
  {
    id: "reel",
    label: "Showreel_4K.mp4",
    kind: "video",
    blurb: "2026 showreel (streamed, adaptive quality)",
    year: "2026",
    src: DEMO_HLS,
    poster: "/video/loop-a.jpg",
  },
  {
    id: "sculpture",
    label: "Sculpture_01.glb",
    kind: "model",
    blurb: "Interactive model, drag to orbit",
    year: "2026",
    src: "/models/sculpture.glb",
  },
  {
    id: "figure",
    label: "Figure_02.glb",
    kind: "model",
    blurb: "Character study",
    year: "2025",
    src: "/models/figure.glb",
  },
  {
    id: "object",
    label: "Object_03.glb",
    kind: "model",
    blurb: "Product visual",
    year: "2025",
    src: "/models/object.glb",
  },
  {
    id: "loop-a",
    label: "Gradient_Loop.mp4",
    kind: "video",
    blurb: "Short loop for a music visual",
    year: "2025",
    src: "/video/loop-a.mp4",
    poster: "/video/loop-a.jpg",
  },
  {
    id: "loop-b",
    label: "Fractal_Study.mp4",
    kind: "video",
    blurb: "Lookdev experiment",
    year: "2024",
    src: "/video/loop-b.mp4",
    poster: "/video/loop-b.jpg",
  },
  {
    id: "stills",
    label: "Stills",
    kind: "gallery",
    blurb: "Renders and frames",
  },
  {
    id: "instagram",
    label: "Instagram.url",
    kind: "link",
    blurb: "Opens in a new tab",
    src: "https://instagram.com",
  },
  {
    id: "vimeo",
    label: "Vimeo.url",
    kind: "link",
    blurb: "Opens in a new tab",
    src: "https://vimeo.com",
  },
  {
    id: "contact",
    label: "Contact.exe",
    kind: "contact",
    blurb: "Bookings and enquiries",
    body: ["For commissions, collaborations and press:"],
  },
];

export const byId = (id: string) => items.find((i) => i.id === id);
