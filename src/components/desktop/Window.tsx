"use client";

import { type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { WindowManager, WinState } from "./useWindowManager";

export type ChromeProps = {
  title: string;
  active: boolean;
  maximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMax: () => void;
  /** Spread onto the element that should act as the drag handle (title bar). */
  dragHandle: { onPointerDown: (e: PointerEvent) => void; onDoubleClick: () => void };
};

type Props = {
  win: WinState;
  wm: WindowManager;
  title: string;
  className?: string;
  bodyClassName?: string;
  /** Inset used when maximized (e.g. leave room for a taskbar). */
  maxInset?: { top?: number; bottom?: number };
  chrome: (p: ChromeProps) => ReactNode;
  children: ReactNode;
};

/** Headless draggable / resizable window. Each concept supplies its own chrome. */
export default function Window({ win, wm, title, className, bodyClassName, maxInset, chrome, children }: Props) {
  if (win.minimized) return null;

  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    wm.focus(win.id);
    if (win.maximized) return;
    const drag = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    const move = (ev: globalThis.PointerEvent) => {
      const x = Math.min(window.innerWidth - 60, Math.max(-win.w + 80, ev.clientX - drag.dx));
      const y = Math.min(window.innerHeight - 40, Math.max(28, ev.clientY - drag.dy));
      wm.move(win.id, x, y);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onResizeDown = (e: PointerEvent) => {
    e.stopPropagation();
    const start = { x: e.clientX, y: e.clientY, w: win.w, h: win.h };
    const move = (ev: globalThis.PointerEvent) => wm.resize(win.id, start.w + ev.clientX - start.x, start.h + ev.clientY - start.y);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const style: CSSProperties = win.maximized
    ? { position: "fixed", left: 0, right: 0, top: maxInset?.top ?? 0, bottom: maxInset?.bottom ?? 0, zIndex: win.z }
    : { position: "fixed", left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={className}
      style={{ ...style, display: "flex", flexDirection: "column" }}
      onPointerDown={() => wm.focus(win.id)}
      role="dialog"
      aria-label={title}
    >
      {chrome({
        title,
        active: wm.activeId === win.id,
        maximized: win.maximized,
        onClose: () => wm.close(win.id),
        onMinimize: () => wm.minimize(win.id),
        onToggleMax: () => wm.toggleMax(win.id),
        dragHandle: { onPointerDown, onDoubleClick: () => wm.toggleMax(win.id) },
      })}
      <div className={bodyClassName} style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {children}
      </div>
      {!win.maximized && (
        <div
          onPointerDown={onResizeDown}
          aria-hidden
          style={{ position: "absolute", right: 0, bottom: 0, width: 16, height: 16, cursor: "nwse-resize", touchAction: "none" }}
        />
      )}
    </section>
  );
}
