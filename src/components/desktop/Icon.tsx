import type { ItemKind } from "@/lib/content";

/**
 * Original pixel-ish SVG icons, drawn for this project (evokes the era without
 * copying any OS icon set). `palette` lets each concept recolour them.
 */
export default function Icon({
  kind,
  size = 40,
  palette = { a: "#ffd75e", b: "#1d3fbb", c: "#ffffff", ink: "#000000" },
}: {
  kind: ItemKind;
  size?: number;
  palette?: { a: string; b: string; c: string; ink: string };
}) {
  const { a, b, c, ink } = palette;
  const s = { shapeRendering: "crispEdges" as const };
  const body = (() => {
    switch (kind) {
      case "about":
        return (
          <>
            <path d="M8 3h11l5 5v21H8z" fill={c} stroke={ink} />
            <path d="M19 3v5h5" fill="none" stroke={ink} />
            <path d="M11 12h10M11 15h10M11 18h10M11 21h7" stroke={b} />
          </>
        );
      case "video":
        return (
          <>
            <rect x="3" y="7" width="26" height="18" fill={b} stroke={ink} />
            <path d="M3 10h26M3 22h26" stroke={ink} />
            <path d="M5 8h2M9 8h2M13 8h2M17 8h2M21 8h2M25 8h2M5 23h2M9 23h2M13 23h2M17 23h2M21 23h2M25 23h2" stroke={c} />
            <path d="M13 12v8l7-4z" fill={a} stroke={ink} />
          </>
        );
      case "model":
        return (
          <>
            <path d="M16 3l11 6v13l-11 7-11-7V9z" fill={a} stroke={ink} />
            <path d="M5 9l11 6 11-6M16 15v14" fill="none" stroke={ink} />
            <path d="M16 15l11-6v13l-11 7z" fill={b} stroke={ink} />
          </>
        );
      case "gallery":
        return (
          <>
            <path d="M3 9h10l2 3h14v15H3z" fill={a} stroke={ink} />
            <rect x="8" y="15" width="16" height="10" fill={c} stroke={ink} />
            <path d="M9 24l5-5 3 3 2-2 4 4z" fill={b} />
          </>
        );
      case "link":
        return (
          <>
            <circle cx="16" cy="16" r="12" fill={b} stroke={ink} />
            <path d="M4 16h24M16 4c-6 6-6 18 0 24M16 4c6 6 6 18 0 24M7 9h18M7 23h18" fill="none" stroke={c} />
            <path d="M18 20l6 6M18 20h5M18 20v5" stroke={a} strokeWidth="2" />
          </>
        );
      case "contact":
        return (
          <>
            <rect x="3" y="7" width="26" height="18" fill={c} stroke={ink} />
            <path d="M3 7l13 10 13-10" fill="none" stroke={ink} />
            <rect x="21" y="9" width="6" height="5" fill={a} stroke={ink} />
          </>
        );
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden {...s}>
      {body}
    </svg>
  );
}
