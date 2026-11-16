"use client";

import { useCallback, useRef, useState } from "react";

export type WinState = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
};

type OpenOpts = Partial<Pick<WinState, "w" | "h" | "x" | "y">>;

/** Tiny window manager shared by the desktop concepts: open / focus / drag / min / max / close. */
export function useWindowManager() {
  const [wins, setWins] = useState<WinState[]>([]);
  const zTop = useRef(10);
  const cascade = useRef(0);

  const focus = useCallback((id: string) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)));
  }, []);

  const open = useCallback((id: string, opts: OpenOpts = {}) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => {
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w));
      const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
      const vh = typeof window === "undefined" ? 800 : window.innerHeight;
      const w = Math.min(opts.w ?? 560, vw - 24);
      const h = Math.min(opts.h ?? 400, vh - 80);
      const step = (cascade.current++ % 6) * 28;
      const x = opts.x ?? Math.max(8, Math.min(vw - w - 8, vw / 2 - w / 2 - 80 + step));
      const y = opts.y ?? Math.max(40, Math.min(vh - h - 90, vh / 2 - h / 2 - 50 + step));
      return [...ws, { id, x, y, w, h, z, minimized: false, maximized: vw < 700 }];
    });
  }, []);

  const close = useCallback((id: string) => setWins((ws) => ws.filter((w) => w.id !== id)), []);
  const minimize = useCallback(
    (id: string) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w))),
    [],
  );
  const toggleMax = useCallback(
    (id: string) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w))),
    [],
  );
  const move = useCallback(
    (id: string, x: number, y: number) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w))),
    [],
  );
  const resize = useCallback(
    (id: string, w: number, h: number) =>
      setWins((ws) => ws.map((win) => (win.id === id ? { ...win, w: Math.max(240, w), h: Math.max(160, h) } : win))),
    [],
  );

  const visible = wins.filter((w) => !w.minimized);
  const activeId = visible.length ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id : null;

  return { wins, activeId, open, close, focus, minimize, toggleMax, move, resize };
}

export type WindowManager = ReturnType<typeof useWindowManager>;
