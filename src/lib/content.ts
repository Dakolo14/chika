// Single source of truth for the desktop's content.
// Work, copy and links come from Chika's main portfolio (chikamara.vercel.app / sidgenesis.myportfolio.com).

export type ItemKind = "about" | "video" | "model" | "image" | "link" | "contact";

export type Item = {
  id: string;
  /** Filename-style label shown in folders and window titles. */
  label: string;
  kind: ItemKind;
  /** Display title (images / films). */
  title?: string;
  /** Short line used under tiles. */
  blurb: string;
  year?: string;
  /** video: MP4 or HLS url. model: .glb url. image: image url. link: external url. */
  src?: string;
  poster?: string;
  /** image: the full project page on his portfolio. */
  href?: string;
  /** Extra copy for about/contact windows. */
  body?: string[];
};

const CDN = "https://cdn.myportfolio.com/a5a7550d-c28c-4090-98c4-499cdf95bbe0";
const SOURCE = "https://sidgenesis.myportfolio.com";

export const owner = {
  name: "Chikamara",
  fullName: "Chikamara Ngerem",
  alias: "Sid Genesis",
  role: "Designer · Photographer · Filmmaker",
  email: "chikacardinal@gmail.com",
  brand: { name: "Cardinal Pieces", href: "https://www.cardinalpieces.com" },
  /** His main showcase site; the desktop links out to it from the dock, menu bar and About. */
  portfolio: { name: "Full Portfolio", href: "https://chikamara.vercel.app/home2" },
};

export const socials = [
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/sid.genesis/" },
  { id: "behance", label: "Behance", href: "https://www.behance.net/chikamarangerem1" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@FlightClub1308" },
  { id: "pinterest", label: "Pinterest", href: "https://www.pinterest.com/idontlikemycamera/" },
  { id: "tumblr", label: "Tumblr", href: "https://www.tumblr.com/blog/idontlikemycamera" },
];

const file = (t: string, ext: string) => `${t.replace(/[:]/g, "").replace(/\s+/g, "_")}.${ext}`;

const work = (group: "gd" | "ph", slug: string, title: string, img: string, blurb: string): Item => ({
  id: `${group}-${slug}`,
  label: file(title, group === "gd" ? "png" : "jpg"),
  kind: "image",
  title,
  blurb,
  src: `${CDN}/${img}`,
  href: `${SOURCE}/${slug}`,
});

export const design: Item[] = [
  work("gd", "suki-concept", "Suki", "a46f94d6-25d4-4f0d-aa67-3acd4f5639ea_rwc_0x207x1170x659x1170.jpg?h=e3d168c75514a13c52e2ed1c852d58d0", "Concept tour art"),
  work("gd", "p-6", "The Arsenal", "8d984afb-7120-40dd-ad38-ee7c0f9cebf4_carw_16x9x1280.png?h=b5a09d8538df9d6a821e063ac39fa940", "Football poster"),
  work("gd", "p", "Super Eagles 2020", "683cf286-368c-47ec-ac3e-0cc74b0a7d0c_carw_16x9x1280.jpg?h=0ba5b074be72872039334c99059fc768", "Poster mix of inspirational Nigerian Super Eagles"),
  work("gd", "p-5", "Alte Warhol Pop Art", "e6f6fa02-3c10-412d-abeb-9b98e48b7600_rwc_86x427x903x509x903.jpg?h=e8d0af61dce334de37324d0fed070c5d", "Warhol-style pop art of alté icons"),
  work("gd", "p-3", "Burna Boy", "5ab55f76-af9e-4cdf-9c54-863565a71cba_carw_16x9x1280.jpg?h=7596daf61087da3efbe4fb8e8059568d", "30 Day Design Challenge, 2020"),
  work("gd", "p-2", "Odunsi Fuji 5000", "b6ce48a1-1700-44c3-8003-adb7e0cfe093_carw_16x9x1280.jpg?h=998d15a60de399954fafcf6f384f7e77", "Concept cover referencing Ijo Fuji"),
  work("gd", "p-1", "Fela Bowie", "b62237eb-ebcf-4446-b74d-72826d2e8ad5_carw_16x9x1280.png?h=4e63c56bfcfb4f23ec6597d954cb76c4", "Fela Kuti × David Bowie, rebels across borders"),
  work("gd", "p-4", "Blender Tests", "832bd689-a3c6-4185-b15e-a8e1216e46bf_carw_16x9x1280.png?h=123e22745bbeb712459284ceb667174a", "3D experiments"),
  work("gd", "graphic-design", "Hasbullah GOT", "a722eef0-9ba0-4ca6-b42f-9a1ef76e3dfd_rwc_0x579x1500x845x1280.png?h=63828570777938dc95ee6899223ac531", "Poster"),
  work("gd", "young-thug", "Young Thug", "067b3e1e-effd-4d32-9199-37726906c07b_rwc_0x436x4800x2705x1280.jpg?h=28cb563ef1df2fec5e1c134d3f51a072", "Poster"),
  work("gd", "super-eagles-atlanta-86", "Super Eagles Atlanta 86", "3d9d3b5f-8553-4fee-b796-fb1d99e8a8f5_rwc_0x0x1277x720x1280.jpg?h=6812936304b0004170383d77e62dc258", "Poster"),
  work("gd", "covid-styling-curation", "Lockdown Styling", "e8cb690c-0022-46cd-9fa2-3c830c4289cc_rwc_18x491x1039x585x1039.jpg?h=2dd1b560709093c4019eefa8d7651c5c", "Styling challenge, 2020"),
];

export const photography: Item[] = [
  work("ph", "not-eleven", "Not Eleven", "49d4aac1-fb77-4601-bc27-c7767b726490_rwc_0x192x1920x1082x1280.jpg?h=fc614a686ca7547df33bcd4b4dc915bf", "Dallas, TX"),
  work("ph", "capsule-005", "Capsule 005: Prudence", "959a2b15-84be-4abd-866f-8bbb808b7a87_carw_16x9x1280.jpg?h=8683f7a9c60b4abaff9aa3d2cec579ae", "Cardinal Pieces"),
  work("ph", "capsule-004", "Capsule 004: Violet", "18b381ce-ccbe-40e5-ad34-99c35122a8b9_rwc_0x384x1365x769x1280.jpg?h=2056a965fdeb71479d1d838c660f2818", "Cardinal Pieces"),
  work("ph", "eesha-and-mike-1", "Eesha", "3beee457-c9bc-446c-aa5c-0008551e3c93_rwc_0x608x1365x769x1280.jpg?h=f28b04860e12a1b8921f709df69e6425", "Portrait"),
  work("ph", "chimdi-styling", "Rex Denim", "13633c01-92bb-46db-ad2d-8c402ae7a0cb_rwc_29x838x1085x611x1280.jpg?h=d7d62401388f0f090b61d00ba94ca27f", "Cardinal Pieces"),
  work("ph", "tokyo-1", "Tokyo", "d5f14eac-6f0b-4d9d-a316-17166da14d96_carw_16x9x1280.jpg?h=56bb38b37af0633c19e7cd60026b0c96", "Street"),
  work("ph", "tokyo", "Tokyo Cardinal", "a1d4d1c8-86d1-48c4-800b-394fa07b9202_rwc_0x4x1080x608x1080.jpg?h=e5c81e1b98423bf5927b26020827797b", "Street Souk editorial"),
  work("ph", "blueberry-yoga-set", "Blueberry", "28b5ba04-4be6-4c9c-b8a9-d8a296161ea4_rwc_0x440x1365x769x1280.jpg?h=0493bbb3970c46b3eaa4378ba61350f0", "Cardinal Pieces"),
  work("ph", "fortitude", "Flight Club: Fortitudo", "c14471f0-5f57-466e-992a-c8e8c31daeb4_rwc_0x96x1920x1082x1280.jpg?h=2f30efa8c2fec4b30758dbf953de4172", "Cardinal Pieces"),
  work("ph", "capsule-003", "Capsule 003", "a246fb92-2c07-498e-a9cb-b5abb8a78034_rwc_20x592x1105x622x1105.jpg?h=28eed00c1774a29cf0f551e5817e859c", "Cardinal Pieces"),
  work("ph", "capsule-002", "Capsule 002: Valor", "edf8336b-14c2-4357-a9c5-8b1ae5d68c13_rwc_0x167x1365x769x1280.jpg?h=01da3c7fdf5f19d6f9c8290df9f5d1d9", "Cardinal Pieces"),
  work("ph", "capsule-001", "Capsule 001: Pith", "ba5b2214-e076-40d6-9abc-b2aebb1729bb_rwc_0x0x5600x3156x1280.jpg?h=489b3a0a6dba2ce5228858860ad1a0b5", "Cardinal Pieces"),
];

export const films: Item[] = [
  {
    id: "reel",
    label: "Showreel_26.mp4",
    kind: "video",
    title: "Showreel ’26",
    blurb: "Design · photo · film",
    year: "2026",
    src: "/media/hero.mp4",
    poster: "/media/hero-poster.jpg",
  },
  {
    id: "prudence",
    label: "Prudence.mov",
    kind: "image",
    title: "Prudence",
    blurb: "Capsule 005 film for Cardinal Pieces",
    src: photography[1].src,
    href: `${SOURCE}/prudence`,
  },
];

export const about: Item = {
  id: "about",
  label: "About_Sid_Genesis.txt",
  kind: "about",
  blurb: "Who is Sid Genesis",
  body: [
    "Sid Genesis is Chikamara Ngerem, a designer, photographer and filmmaker turning culture, football and fashion into images that stay with you.",
    "Founder of Cardinal Pieces. From Warhol-style pop art of alté icons to editorial capsule shoots in Dallas and Tokyo.",
  ],
};

export const contact: Item = {
  id: "contact",
  label: "Lets_Talk.app",
  kind: "contact",
  blurb: "Commissions & collabs",
  body: ["Commissions, collaborations, press. Pick your class and board."],
};

export const links: Item[] = [
  ...socials.map((s): Item => ({ id: s.id, label: `${s.label}.url`, kind: "link", blurb: "Opens in a new tab", src: s.href })),
  { id: "cardinal", label: "Cardinal_Pieces.url", kind: "link", blurb: "His brand", src: owner.brand.href },
];

export const items: Item[] = [about, ...design, ...photography, ...films, ...links, contact];

export const byId = (id: string) => items.find((i) => i.id === id);
